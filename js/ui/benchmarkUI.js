import { runBenchmark, calculateGrowth } from '../benchmark/benchmark.js';
import { renderCharts } from '../charts/charts.js';

const MAX_ESTIMATED_COMPARISONS = 25_000_000;

export function setupBenchmarkUI() {
  const form = document.querySelector('#benchmark-form');
  const mode = document.querySelector('#experiment-mode');
  const fixedField = document.querySelector('#fixed-pattern-field');
  const proportionField = document.querySelector('#proportion-field');
  const warning = document.querySelector('#benchmark-warning');
  const runButton = document.querySelector('#run-benchmark');
  const status = document.querySelector('#benchmark-status');
  const exportButton = document.querySelector('#export-csv');
  const scale = document.querySelector('#scale-select');
  let latestRows = [];

  mode.addEventListener('change', () => {
    const proportional = mode.value === 'proportional';
    fixedField.hidden = proportional;
    proportionField.hidden = !proportional;
    document.querySelector('#sizes-input').value = proportional
      ? '100, 500, 1000, 2500, 5000, 10000'
      : '100, 500, 1000, 5000, 10000, 50000, 100000';
  });

  scale.addEventListener('change', () => {
    if (latestRows.length) renderCharts(latestRows, scale.value);
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const parsed = parseConfig();
    if (!parsed.sizes.length) {
      showWarning('Informe ao menos um tamanho inteiro positivo.');
      return;
    }

    const limited = limitExpensiveSizes(parsed);
    if (limited.removed.length) {
      showWarning(`Para manter a página responsiva, n = ${limited.removed.join(', ')} foi removido: a estimativa excede ${formatInteger(MAX_ESTIMATED_COMPARISONS)} comparações por execução.`);
    } else {
      warning.hidden = true;
    }
    if (!limited.sizes.length) return;

    runButton.disabled = true;
    exportButton.disabled = true;
    status.textContent = 'AQUECENDO';
    runButton.innerHTML = 'EXECUTANDO… <span>·</span>';

    try {
      latestRows = await runBenchmark({ ...parsed, sizes: limited.sizes }, ({ current, total }) => {
        status.textContent = `${current} / ${total}`;
        runButton.innerHTML = `MEDINDO ${current} DE ${total} <span>→</span>`;
      });
      renderBenchmarkResults(latestRows, parsed);
      exportButton.disabled = false;
      status.textContent = 'CONCLUÍDO';
    } catch (error) {
      status.textContent = 'ERRO';
      showWarning(error.message);
    } finally {
      runButton.disabled = false;
      runButton.innerHTML = 'EXECUTAR NOVAMENTE <span>↻</span>';
    }
  });

  exportButton.addEventListener('click', () => exportCsv(latestRows));

  function parseConfig() {
    const patternMode = mode.value;
    const sizes = [...new Set(document.querySelector('#sizes-input').value
      .split(/[;,\s]+/).map(Number).filter((value) => Number.isInteger(value) && value > 0))]
      .sort((a, b) => a - b);
    return {
      sizes,
      patternMode,
      patternSize: Number(document.querySelector('#benchmark-pattern-size').value),
      proportion: Number(document.querySelector('#proportion-select').value),
      scenario: document.querySelector('#scenario-select').value,
      runs: Number(document.querySelector('#runs-select').value),
      warmups: 3,
      seed: 2025
    };
  }

  function showWarning(message) {
    warning.textContent = message;
    warning.hidden = false;
  }
}

function limitExpensiveSizes(config) {
  const sizes = [];
  const removed = [];
  for (const n of config.sizes) {
    const m = config.patternMode === 'fixed'
      ? config.patternSize
      : Math.max(1, Math.floor(n * config.proportion));
    const estimate = Math.max(0, n - m + 1) * m;
    (estimate <= MAX_ESTIMATED_COMPARISONS ? sizes : removed).push(n);
  }
  return { sizes, removed };
}

function renderBenchmarkResults(rows, config) {
  document.querySelector('#benchmark-empty').hidden = true;
  document.querySelector('#benchmark-results').hidden = false;
  document.querySelector('#benchmark-table-section').hidden = false;
  document.querySelector('#growth-section').hidden = rows.length < 2;
  renderCharts(rows, document.querySelector('#scale-select').value);

  document.querySelector('#benchmark-table tbody').innerHTML = rows.map((row) => `
    <tr><td>${formatInteger(row.n)}</td><td>${formatInteger(row.m)}</td><td>${scenarioLabel(row.scenario)}</td>
    <td>${formatMs(row.bfTime.mean)}</td><td>${formatMs(row.lpsTime.mean)}</td><td>${formatMs(row.searchTime.mean)}</td><td>${formatMs(row.totalTime.mean)}</td>
    <td>${formatInteger(row.bfComparisons)}</td><td>${formatInteger(row.kmpComparisons)}</td>
    <td class="${row.reliable ? '' : 'reliability-note'}">${row.speedup == null ? '—' : `${row.speedup.toFixed(2).replace('.', ',')}×`}</td></tr>`).join('');

  const growth = calculateGrowth(rows);
  document.querySelector('#growth-table tbody').innerHTML = growth.map((row) => `
    <tr><td>${formatInteger(row.from)} → ${formatInteger(row.to)}</td>
    <td>${factor(row.bfPredicted)}</td><td>${factor(row.bfMeasured)}</td><td>${percent(row.bfError)}</td>
    <td>${factor(row.kmpPredicted)}</td><td>${factor(row.kmpMeasured)}</td><td>${percent(row.kmpError)}</td></tr>`).join('');
  document.querySelector('#growth-explanation').textContent = config.patternMode === 'fixed'
    ? 'Como m permanece fixo, a previsão da Força Bruta em função de n é aproximadamente linear — não quadrática.'
    : `Como m = ${(config.proportion * 100).toFixed(0)}% de n, a previsão usa (n − m + 1)m e evidencia o crescimento próximo do quadrático no cenário desfavorável.`;
}

function exportCsv(rows) {
  if (!rows.length) return;
  const header = ['n', 'm', 'cenario', 'bf_ms', 'kmp_lps_ms', 'kmp_busca_ms', 'kmp_total_ms', 'comparacoes_bf', 'comparacoes_kmp', 'speedup'];
  const lines = rows.map((row) => [row.n, row.m, row.scenario, row.bfTime.mean, row.lpsTime.mean, row.searchTime.mean, row.totalTime.mean, row.bfComparisons, row.kmpComparisons, row.speedup ?? ''].join(','));
  const blob = new Blob([[header.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'benchmark-forca-bruta-vs-kmp.csv';
  link.click();
  URL.revokeObjectURL(url);
}

function formatInteger(value) { return new Intl.NumberFormat('pt-BR').format(value); }
function formatMs(value) { return `${new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 4, maximumFractionDigits: 4 }).format(value)} ms`; }
function factor(value) { return `${value.toFixed(2).replace('.', ',')}×`; }
function percent(value) { return `${value.toFixed(1).replace('.', ',')}%`; }
function scenarioLabel(value) { return ({ adversarial: 'Desfavorável', random: 'Aleatório', periodic: 'Periódico' })[value] ?? value; }
