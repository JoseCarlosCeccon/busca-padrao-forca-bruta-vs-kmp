export function renderBruteForcePanel({ text, pattern, step, index, total }) {
  const safeStep = step ?? {
    type: 'idle', start: 0, textIndex: -1, patternIndex: -1,
    comparisons: 0, alignments: 0, occurrences: [],
    message: 'Execute uma busca para gerar a animação.'
  };

  return `
    <article class="visual-panel" data-visualizer="brute">
      <header class="visual-panel-header">
        <div><span>01 / ALGORITMO</span><h3>Força Bruta</h3></div>
        <b class="step-badge">PASSO ${Math.max(1, index + 1)} / ${Math.max(1, total)}</b>
      </header>
      <div class="visual-body">
        <div class="row-label"><span>TEXTO / ÍNDICES</span><span>i = ${formatIndex(safeStep.textIndex)}</span></div>
        <div class="char-stage">
          ${renderTextRow(text, safeStep)}
          <div class="row-label"><span>PADRÃO ALINHADO</span><span>j = ${formatIndex(safeStep.patternIndex)}</span></div>
          ${renderPatternRow(text.length, pattern, safeStep)}
        </div>
        <div class="step-message">${escapeHtml(safeStep.message)}</div>
        <div class="live-counters">
          <div><span>ALINHAMENTO</span><strong>${safeStep.alignments ?? 0}</strong></div>
          <div><span>COMPARAÇÕES</span><strong>${safeStep.comparisons ?? 0}</strong></div>
          <div><span>OCORRÊNCIAS</span><strong>${safeStep.occurrences?.length ?? 0}</strong></div>
          <div><span>POSIÇÃO TEXTO</span><strong>${formatIndex(safeStep.textIndex)}</strong></div>
        </div>
      </div>
    </article>`;
}

function renderTextRow(text, step) {
  const cells = [...text].map((char, index) => {
    const found = step.occurrences?.some((position) =>
      index >= position && index < position + (step.patternIndex + 1 || 0));
    const state = index === step.textIndex
      ? (step.type === 'mismatch' ? 'mismatch' : step.type === 'match' || step.type === 'found' ? 'match' : 'current')
      : found ? 'found' : '';
    return `<span class="char-cell ${state}"><small class="char-index">${index}</small>${escapeHtml(char)}</span>`;
  }).join('');
  return `<div class="char-row">${cells}</div>`;
}

function renderPatternRow(textLength, pattern, step) {
  const length = Math.max(textLength, (step.start ?? 0) + pattern.length);
  const cells = Array.from({ length }, (_, index) => {
    const relative = index - (step.start ?? 0);
    if (relative < 0 || relative >= pattern.length) return '<span class="char-cell empty"></span>';
    const state = relative === step.patternIndex
      ? (step.type === 'mismatch' ? 'mismatch' : step.type === 'match' || step.type === 'found' ? 'match' : 'current')
      : step.type === 'found' ? 'found' : '';
    return `<span class="char-cell ${state}">${escapeHtml(pattern[relative])}</span>`;
  }).join('');
  return `<div class="char-row">${cells}</div>`;
}

function formatIndex(value) { return Number.isInteger(value) && value >= 0 ? value : '—'; }
function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[char]);
}
