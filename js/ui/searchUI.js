import { bruteForceSearch } from '../algorithms/bruteForce.js';
import { buildLps } from '../algorithms/lps.js';
import { kmpSearchWithLps } from '../algorithms/kmp.js';
import { generateInput } from '../benchmark/generators.js';

export const PRESETS = {
  classic: { text: 'ABABDABACDABABCABAB', pattern: 'ABABCABAB' },
  overlap: { text: 'AAAAA', pattern: 'AAA' },
  missing: { text: 'ABCDEFGHIJKLMNOP', pattern: 'XYZ' },
  adversarial: { text: 'A'.repeat(80), pattern: `${'A'.repeat(11)}B` },
  random: generateInput({ n: 72, m: 8, scenario: 'random', seed: 2025 })
};

export function executeMeasuredSearch(text, pattern) {
  let start = performance.now();
  const brute = bruteForceSearch(text, pattern);
  const bruteTime = performance.now() - start;

  start = performance.now();
  const lpsResult = buildLps(pattern);
  const lpsTime = performance.now() - start;

  start = performance.now();
  const kmpSearch = kmpSearchWithLps(text, pattern, lpsResult.lps);
  const searchTime = performance.now() - start;

  if (!samePositions(brute.occurrences, kmpSearch.occurrences)) {
    throw new Error('Falha de consistência: os algoritmos retornaram posições diferentes.');
  }

  return {
    brute: { ...brute, time: bruteTime },
    kmp: {
      ...kmpSearch,
      lps: lpsResult.lps,
      lpsComparisons: lpsResult.comparisons,
      totalComparisons: lpsResult.comparisons + kmpSearch.comparisons,
      preprocessingTime: lpsTime,
      searchTime,
      totalTime: lpsTime + searchTime
    }
  };
}

export function renderSearchResults(root, result, { text, pattern, mode }) {
  const n = text.length;
  const m = pattern.length;
  const cards = [];

  if (mode !== 'kmp') {
    cards.push(`
      <article class="result-card" data-symbol="×">
        <header class="result-card-header"><div><span>01 / RESULTADO</span><h3>Força Bruta</h3></div><b class="complexity-pill">O(n × m)</b></header>
        <div class="result-main"><strong>${result.brute.occurrences.length}</strong><span>ocorrência(s)</span></div>
        <dl class="result-metrics">
          <div><dt>COMPARAÇÕES</dt><dd>${formatInteger(result.brute.comparisons)}</dd></div>
          <div><dt>ALINHAMENTOS</dt><dd>${formatInteger(result.brute.alignments)}</dd></div>
          <div><dt>TEMPO REAL</dt><dd>${formatTime(result.brute.time)}</dd></div>
          <div><dt>TEXTO (n)</dt><dd>${n}</dd></div>
          <div><dt>PADRÃO (m)</dt><dd>${m}</dd></div>
          <div><dt>ESPAÇO AUX.</dt><dd>Θ(1)</dd></div>
        </dl>
        <p class="positions">Padrão <code>${escapeHtml(pattern)}</code> — posições: <code>${formatPositions(result.brute.occurrences)}</code></p>
      </article>`);
  }

  if (mode !== 'brute') {
    cards.push(`
      <article class="result-card" data-symbol="π">
        <header class="result-card-header"><div><span>02 / RESULTADO</span><h3>KMP</h3></div><b class="complexity-pill">O(n + m)</b></header>
        <div class="result-main"><strong>${result.kmp.occurrences.length}</strong><span>ocorrência(s)</span></div>
        <dl class="result-metrics">
          <div><dt>COMP. BUSCA</dt><dd>${formatInteger(result.kmp.comparisons)}</dd></div>
          <div><dt>COMP. LPS</dt><dd>${formatInteger(result.kmp.lpsComparisons)}</dd></div>
          <div><dt>COMP. TOTAIS</dt><dd>${formatInteger(result.kmp.totalComparisons)}</dd></div>
          <div><dt>PREPARAÇÃO</dt><dd>${formatTime(result.kmp.preprocessingTime)}</dd></div>
          <div><dt>BUSCA</dt><dd>${formatTime(result.kmp.searchTime)}</dd></div>
          <div><dt>TEMPO TOTAL</dt><dd>${formatTime(result.kmp.totalTime)}</dd></div>
          <div><dt>USOS DA LPS</dt><dd>${formatInteger(result.kmp.lpsUpdates)}</dd></div>
          <div><dt>LPS</dt><dd>[${result.kmp.lps.join(', ')}]</dd></div>
          <div><dt>ESPAÇO AUX.</dt><dd>Θ(m)</dd></div>
        </dl>
        <p class="positions">Padrão <code>${escapeHtml(pattern)}</code> — posições: <code>${formatPositions(result.kmp.occurrences)}</code></p>
      </article>`);
  }

  if (mode === 'both') {
    cards.push(`<div class="result-consistency"><span>✓</span> CONSISTÊNCIA VERIFICADA: Força Bruta e KMP retornaram exatamente as mesmas posições, inclusive em sobreposições.</div>`);
  }
  root.innerHTML = cards.join('');
}

export function runValidationMatrix() {
  const cases = [
    ['ABCDEF', 'ABC'], ['ABCDEF', 'DEF'], ['XXABCYY', 'ABC'],
    ['ABCDEFGHIJKLMNOP', 'XYZ'], ['AAAAA', 'AAA'], ['AB', 'ABCD'],
    ['A', 'A'], ['BANANA', 'A'], ['AAAAAAAAAAB', 'AAAAB']
  ];

  const failures = [];
  cases.forEach(([text, pattern], index) => {
    const bf = bruteForceSearch(text, pattern).occurrences;
    const { lps } = buildLps(pattern);
    const kmp = kmpSearchWithLps(text, pattern, lps).occurrences;
    if (!samePositions(bf, kmp)) failures.push(index + 1);
  });
  return { total: cases.length, failures };
}

export function formatTime(value) {
  if (value < 0.001) return '< 0,001 ms';
  return `${new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 3, maximumFractionDigits: 4 }).format(value)} ms`;
}

function formatInteger(value) { return new Intl.NumberFormat('pt-BR').format(value); }
function formatPositions(positions) { return positions.length ? `[${positions.join(', ')}]` : '[]'; }
function samePositions(a, b) { return a.length === b.length && a.every((value, i) => value === b[i]); }
function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[char]);
}
