/** Busca ingênua instrumentada. Não usa APIs prontas de substring. */
export function bruteForceSearch(text, pattern) {
  validateInput(text, pattern);

  const occurrences = [];
  let comparisons = 0;
  let alignments = 0;

  if (pattern.length > text.length) {
    return { occurrences, comparisons, alignments };
  }

  for (let start = 0; start <= text.length - pattern.length; start += 1) {
    alignments += 1;
    let matched = true;

    for (let j = 0; j < pattern.length; j += 1) {
      comparisons += 1;
      if (text[start + j] !== pattern[j]) {
        matched = false;
        break;
      }
    }

    if (matched) occurrences.push(start);
  }

  return { occurrences, comparisons, alignments };
}

/** Gera estados completos para a animação, separada do código cronometrado. */
export function createBruteForceTrace(text, pattern) {
  validateInput(text, pattern);

  const steps = [];
  const occurrences = [];
  let comparisons = 0;
  let alignments = 0;

  if (pattern.length > text.length) {
    steps.push({
      type: 'done', start: 0, textIndex: -1, patternIndex: -1,
      comparisons, alignments, occurrences: [],
      message: 'O padrão é maior que o texto; não há alinhamentos possíveis.'
    });
    return steps;
  }

  for (let start = 0; start <= text.length - pattern.length; start += 1) {
    alignments += 1;
    let matched = true;

    steps.push(snapshot('align', start, start, 0,
      `Alinhamento ${alignments}: o padrão começa na posição ${start}.`));

    for (let j = 0; j < pattern.length; j += 1) {
      comparisons += 1;
      const isMatch = text[start + j] === pattern[j];
      steps.push(snapshot(isMatch ? 'match' : 'mismatch', start, start + j, j,
        isMatch
          ? `“${text[start + j]}” = “${pattern[j]}”: avance no padrão.`
          : `“${text[start + j]}” ≠ “${pattern[j]}”: abandone este alinhamento.`));

      if (!isMatch) {
        matched = false;
        break;
      }
    }

    if (matched) {
      occurrences.push(start);
      steps.push(snapshot('found', start, start + pattern.length - 1, pattern.length - 1,
        `Ocorrência encontrada na posição ${start}.`));
    }

    if (start < text.length - pattern.length) {
      steps.push(snapshot('shift', start + 1, start + 1, 0,
        `Força Bruta desloca o padrão uma posição e reinicia em j = 0.`));
    }
  }

  steps.push(snapshot('done', Math.max(0, text.length - pattern.length), -1, -1,
    `Busca concluída com ${occurrences.length} ocorrência(s).`));
  return steps;

  function snapshot(type, start, textIndex, patternIndex, message) {
    return {
      type, start, textIndex, patternIndex, message,
      comparisons, alignments, occurrences: [...occurrences]
    };
  }
}

function validateInput(text, pattern) {
  if (typeof text !== 'string' || typeof pattern !== 'string') {
    throw new TypeError('Texto e padrão devem ser strings.');
  }
  if (pattern.length === 0) throw new RangeError('O padrão não pode ser vazio.');
}
