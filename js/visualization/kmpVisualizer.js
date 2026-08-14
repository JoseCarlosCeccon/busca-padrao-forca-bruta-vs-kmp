export function renderKmpPanel({ text, pattern, lps, phase, step, index, total }) {
  const safeStep = step ?? { type: 'idle', message: 'Execute uma busca para gerar a animação.' };
  const isLps = phase === 'lps';

  return `
    <article class="visual-panel" data-visualizer="kmp">
      <header class="visual-panel-header">
        <div><span>02 / ALGORITMO</span><h3>Knuth–Morris–Pratt</h3></div>
        <b class="step-badge">PASSO ${Math.max(1, index + 1)} / ${Math.max(1, total)}</b>
      </header>
      <div class="visual-body">
        <div class="phase-tabs"><span class="${isLps ? 'active' : ''}">ETAPA 1 — CONSTRUIR LPS</span><span class="${!isLps ? 'active' : ''}">ETAPA 2 — BUSCAR</span></div>
        ${isLps ? renderLpsPhase(pattern, safeStep) : renderSearchPhase(text, pattern, lps, safeStep)}
      </div>
    </article>`;
}

function renderLpsPhase(pattern, step) {
  const currentLps = step.lps ?? new Array(pattern.length).fill(0);
  return `
    <div class="row-label"><span>PADRÃO</span><span>i = ${formatIndex(step.i)} / len = ${step.len ?? 0}</span></div>
    <div class="char-stage">
      <div class="char-row">${[...pattern].map((char, i) => `<span class="char-cell ${i === step.i ? (step.type === 'zero' || step.type === 'fallback' ? 'mismatch' : 'match') : ''}"><small class="char-index">${i}</small>${escapeHtml(char)}</span>`).join('')}</div>
    </div>
    <div class="lps-table-wrap">
      <table class="lps-mini"><thead><tr><th>ÍNDICE</th>${[...pattern].map((_, i) => `<th>${i}</th>`).join('')}</tr></thead>
      <tbody><tr><th>CARACTERE</th>${[...pattern].map((char, i) => `<td class="${i === step.i ? 'active' : ''}">${escapeHtml(char)}</td>`).join('')}</tr>
      <tr><th>LPS</th>${currentLps.map((value, i) => `<td class="${i === step.i ? 'active' : ''}">${value}</td>`).join('')}</tr></tbody></table>
    </div>
    <div class="prefix-suffix"><div>PREFIXO CONSIDERADO<code>${escapeHtml(step.prefix ?? '—')}</code></div><div>SUFIXO CONSIDERADO<code>${escapeHtml(step.suffix ?? '—')}</code></div></div>
    <div class="step-message">${escapeHtml(step.message)}</div>
    <div class="live-counters">
      <div><span>ÍNDICE i</span><strong>${formatIndex(step.i)}</strong></div>
      <div><span>COMPRIMENTO len</span><strong>${step.len ?? 0}</strong></div>
      <div><span>COMPARAÇÕES LPS</span><strong>${step.comparisons ?? 0}</strong></div>
      <div><span>VALOR ATUAL</span><strong>${step.i >= 0 ? currentLps[step.i] ?? 0 : '—'}</strong></div>
    </div>`;
}

function renderSearchPhase(text, pattern, lps, step) {
  return `
    <div class="row-label"><span>TEXTO / ÍNDICES</span><span>i = ${formatIndex(step.textIndex)}</span></div>
    <div class="char-stage">
      <div class="char-row">${[...text].map((char, i) => {
        const inOccurrence = step.occurrences?.some((position) => i >= position && i < position + pattern.length);
        const current = i === step.textIndex;
        const state = current ? (step.type === 'fallback' || step.type === 'advance-text' ? 'mismatch' : 'match') : inOccurrence ? 'found' : '';
        return `<span class="char-cell ${state}"><small class="char-index">${i}</small>${escapeHtml(char)}</span>`;
      }).join('')}</div>
      <div class="row-label"><span>PADRÃO ALINHADO</span><span>j = ${formatIndex(step.patternIndex)}</span></div>
      ${renderAlignedPattern(text.length, pattern, step)}
    </div>
    <div class="lps-table-wrap"><table class="lps-mini"><thead><tr><th>ÍNDICE</th>${[...pattern].map((_, i) => `<th>${i}</th>`).join('')}</tr></thead><tbody><tr><th>LPS</th>${lps.map((value, i) => `<td class="${step.type === 'fallback' && i === step.patternIndex - 1 ? 'active' : ''}">${value}</td>`).join('')}</tr></tbody></table></div>
    <div class="step-message">${escapeHtml(step.message)}</div>
    <div class="live-counters">
      <div><span>ÍNDICE i</span><strong>${formatIndex(step.textIndex)}</strong></div>
      <div><span>ÍNDICE j</span><strong>${formatIndex(step.patternIndex)}</strong></div>
      <div><span>COMPARAÇÕES</span><strong>${step.comparisons ?? 0}</strong></div>
      <div><span>USOS DA LPS</span><strong>${step.lpsUpdates ?? 0}</strong></div>
    </div>`;
}

function renderAlignedPattern(textLength, pattern, step) {
  const start = Math.max(0, step.patternStart ?? 0);
  const length = Math.max(textLength, start + pattern.length);
  return `<div class="char-row">${Array.from({ length }, (_, i) => {
    const relative = i - start;
    if (relative < 0 || relative >= pattern.length) return '<span class="char-cell empty"></span>';
    const current = relative === step.patternIndex;
    const state = current ? (step.type === 'fallback' || step.type === 'advance-text' ? 'mismatch' : 'match') : step.type === 'found' ? 'found' : '';
    return `<span class="char-cell ${state}">${escapeHtml(pattern[relative])}</span>`;
  }).join('')}</div>`;
}

function formatIndex(value) { return Number.isInteger(value) && value >= 0 ? value : '—'; }
function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[char]);
}
