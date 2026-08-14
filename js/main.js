import { createBruteForceTrace } from './algorithms/bruteForce.js';
import { buildLps, createLpsTrace } from './algorithms/lps.js';
import { createKmpSearchTrace } from './algorithms/kmp.js';
import { generateInput } from './benchmark/generators.js';
import { createAnimationController } from './ui/animationController.js';
import { setupBenchmarkUI } from './ui/benchmarkUI.js';
import { PRESETS, executeMeasuredSearch, renderSearchResults, runValidationMatrix } from './ui/searchUI.js';

const elements = {
  form: document.querySelector('#search-form'),
  text: document.querySelector('#text-input'),
  pattern: document.querySelector('#pattern-input'),
  algorithm: document.querySelector('#algorithm-select'),
  error: document.querySelector('#form-error'),
  results: document.querySelector('#results'),
  textCount: document.querySelector('#text-count'),
  patternCount: document.querySelector('#pattern-count')
};

const animation = createAnimationController({
  root: document.querySelector('#visualizer-root'),
  previous: document.querySelector('#prev-step'),
  next: document.querySelector('#next-step'),
  play: document.querySelector('#play-animation'),
  pause: document.querySelector('#pause-animation'),
  reset: document.querySelector('#reset-animation'),
  speed: document.querySelector('#speed-range'),
  speedOutput: document.querySelector('#speed-output'),
  progress: document.querySelector('#timeline-progress')
});

elements.form.addEventListener('submit', (event) => {
  event.preventDefault();
  executeCurrentSearch(true);
});
elements.text.addEventListener('input', updateCounts);
elements.pattern.addEventListener('input', updateCounts);

document.querySelector('#preset-list').addEventListener('click', (event) => {
  const button = event.target.closest('[data-preset]');
  if (!button) return;
  applyExample(PRESETS[button.dataset.preset]);
  document.querySelectorAll('[data-preset]').forEach((item) => item.classList.toggle('active', item === button));
});

let generatedSeed = 2026;
document.querySelector('#new-example').addEventListener('click', () => {
  const input = generateInput({ n: 56, m: 7, scenario: 'random', seed: generatedSeed });
  generatedSeed += 1;
  applyExample(input);
  document.querySelectorAll('[data-preset]').forEach((item) => item.classList.remove('active'));
});

document.querySelector('#run-validation').addEventListener('click', () => {
  const output = document.querySelector('#validation-output');
  const result = runValidationMatrix();
  const passed = result.failures.length === 0;
  output.textContent = passed ? `${result.total} / ${result.total} APROVADOS` : `FALHAS: ${result.failures.join(', ')}`;
  output.className = passed ? 'success' : 'failure';
});

setupBenchmarkUI();
updateCounts();
executeCurrentSearch(false);

function executeCurrentSearch(scrollToResults) {
  const text = elements.text.value;
  const pattern = elements.pattern.value;
  const mode = elements.algorithm.value;
  elements.error.hidden = true;

  if (!pattern.length) return showError('Informe um padrão não vazio para iniciar a busca.');
  if (text.length > 350 && scrollToResults) {
    showError('Para preservar a legibilidade da animação, use até 350 caracteres no comparador. Entradas maiores podem ser testadas no benchmark.');
    return;
  }

  try {
    const result = executeMeasuredSearch(text, pattern);
    renderSearchResults(elements.results, result, { text, pattern, mode });

    const bruteTrace = createBruteForceTrace(text, pattern);
    const lpsTrace = createLpsTrace(pattern).map((step) => ({ phase: 'lps', step }));
    const { lps } = buildLps(pattern);
    const searchTrace = createKmpSearchTrace(text, pattern, lps).map((step) => ({ phase: 'search', step }));
    animation.setData({ text, pattern, mode, lps, bruteTrace, kmpTrace: [...lpsTrace, ...searchTrace] });

    if (scrollToResults) elements.results.scrollIntoView({ behavior: 'smooth', block: 'center' });
  } catch (error) {
    showError(error.message);
  }
}

function applyExample(example) {
  elements.text.value = example.text;
  elements.pattern.value = example.pattern;
  updateCounts();
  executeCurrentSearch(false);
}

function updateCounts() {
  elements.textCount.textContent = `${elements.text.value.length} caracteres`;
  elements.patternCount.textContent = `${elements.pattern.value.length} caracteres`;
}

function showError(message) {
  elements.error.textContent = message;
  elements.error.hidden = false;
}
