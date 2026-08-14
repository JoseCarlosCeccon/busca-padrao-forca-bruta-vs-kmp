import { renderBruteForcePanel } from '../visualization/bruteForceVisualizer.js';
import { renderKmpPanel } from '../visualization/kmpVisualizer.js';

export function createAnimationController(elements) {
  let data = null;
  let current = 0;
  let timer = null;

  elements.next.addEventListener('click', () => move(1));
  elements.previous.addEventListener('click', () => move(-1));
  elements.play.addEventListener('click', play);
  elements.pause.addEventListener('click', pause);
  elements.reset.addEventListener('click', () => { pause(); current = 0; render(); });
  elements.speed.addEventListener('input', () => {
    elements.speedOutput.value = `${(700 / Number(elements.speed.value)).toFixed(1).replace('.', ',')}×`;
  });

  function setData(nextData) {
    pause();
    data = nextData;
    current = 0;
    render();
  }

  function move(delta) {
    if (!data) return;
    pause();
    current = clamp(current + delta, 0, maxSteps() - 1);
    render();
  }

  function play() {
    if (!data || timer) return;
    if (current >= maxSteps() - 1) current = 0;
    tick();
  }

  function tick() {
    render();
    if (current >= maxSteps() - 1) { pause(); return; }
    current += 1;
    timer = setTimeout(tick, Number(elements.speed.value));
  }

  function pause() {
    if (timer) clearTimeout(timer);
    timer = null;
  }

  function maxSteps() {
    if (!data) return 1;
    return Math.max(data.bruteTrace?.length ?? 0, data.kmpTrace?.length ?? 0, 1);
  }

  function render() {
    if (!data) return;
    const total = maxSteps();
    const panels = [];

    if (data.mode !== 'kmp') {
      const mapped = mapIndex(current, total, data.bruteTrace.length);
      panels.push(renderBruteForcePanel({
        text: data.text, pattern: data.pattern,
        step: data.bruteTrace[mapped], index: mapped, total: data.bruteTrace.length
      }));
    }

    if (data.mode !== 'brute') {
      const mapped = mapIndex(current, total, data.kmpTrace.length);
      const item = data.kmpTrace[mapped];
      panels.push(renderKmpPanel({
        text: data.text, pattern: data.pattern, lps: data.lps,
        phase: item.phase, step: item.step, index: mapped, total: data.kmpTrace.length
      }));
    }

    elements.root.classList.toggle('single', panels.length === 1);
    elements.root.innerHTML = panels.join('');
    elements.progress.style.width = `${total <= 1 ? 100 : current / (total - 1) * 100}%`;
    elements.previous.disabled = current === 0;
    elements.next.disabled = current >= total - 1;
  }

  return { setData, pause };
}

function mapIndex(index, sourceLength, targetLength) {
  if (targetLength <= 1 || sourceLength <= 1) return 0;
  return Math.min(targetLength - 1, Math.round(index / (sourceLength - 1) * (targetLength - 1)));
}
function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }
