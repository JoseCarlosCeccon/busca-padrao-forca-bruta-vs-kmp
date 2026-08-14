import { buildLps } from './lps.js';

/** Busca KMP usando uma LPS já construída; adequada para medir só a busca. */
export function kmpSearchWithLps(text, pattern, lps) {
  validateInput(text, pattern, lps);
  const occurrences = [];
  let comparisons = 0;
  let lpsUpdates = 0;
  let i = 0;
  let j = 0;

  while (i < text.length) {
    comparisons += 1;
    if (text[i] === pattern[j]) {
      i += 1;
      j += 1;

      if (j === pattern.length) {
        occurrences.push(i - j);
        j = lps[j - 1];
        lpsUpdates += 1;
      }
    } else if (j > 0) {
      j = lps[j - 1];
      lpsUpdates += 1;
    } else {
      i += 1;
    }
  }

  return { occurrences, comparisons, lpsUpdates };
}

/** Resultado agregado: explicita preparação e busca. */
export function kmpSearch(text, pattern) {
  const preprocessing = buildLps(pattern);
  const search = kmpSearchWithLps(text, pattern, preprocessing.lps);
  return {
    occurrences: search.occurrences,
    lps: preprocessing.lps,
    lpsComparisons: preprocessing.comparisons,
    searchComparisons: search.comparisons,
    totalComparisons: preprocessing.comparisons + search.comparisons,
    lpsUpdates: search.lpsUpdates
  };
}

export function createKmpSearchTrace(text, pattern, lps) {
  validateInput(text, pattern, lps);
  const steps = [];
  const occurrences = [];
  let comparisons = 0;
  let lpsUpdates = 0;
  let i = 0;
  let j = 0;

  while (i < text.length) {
    comparisons += 1;
    const oldI = i;
    const oldJ = j;
    const isMatch = text[i] === pattern[j];

    if (isMatch) {
      i += 1;
      j += 1;
      steps.push(snapshot('match', oldI, oldJ,
        `“${text[oldI]}” = “${pattern[oldJ]}”: avance i e j.`));

      if (j === pattern.length) {
        const position = i - j;
        occurrences.push(position);
        const nextJ = lps[j - 1];
        lpsUpdates += 1;
        steps.push(snapshot('found', i - 1, j - 1,
          `Ocorrência em ${position}; use LPS[${j - 1}] = ${nextJ} para buscar sobreposições.`));
        j = nextJ;
      }
    } else if (j > 0) {
      const nextJ = lps[j - 1];
      lpsUpdates += 1;
      steps.push(snapshot('fallback', i, j,
        `Mismatch: i permanece em ${i} e j volta por LPS[${j - 1}] = ${nextJ}.`, nextJ));
      j = nextJ;
    } else {
      steps.push(snapshot('advance-text', i, j,
        `Mismatch com j = 0: avance apenas i.`));
      i += 1;
    }
  }

  steps.push(snapshot('done', -1, -1,
    `Busca concluída com ${occurrences.length} ocorrência(s).`));
  return steps;

  function snapshot(type, textIndex, patternIndex, message, nextJ = j) {
    return {
      type, textIndex, patternIndex, i, j, nextJ, message,
      patternStart: textIndex >= 0 ? textIndex - patternIndex : Math.max(0, i - j),
      comparisons, lpsUpdates, occurrences: [...occurrences]
    };
  }
}

function validateInput(text, pattern, lps) {
  if (typeof text !== 'string' || typeof pattern !== 'string') {
    throw new TypeError('Texto e padrão devem ser strings.');
  }
  if (pattern.length === 0) throw new RangeError('O padrão não pode ser vazio.');
  if (!Array.isArray(lps) || lps.length !== pattern.length) {
    throw new TypeError('A tabela LPS deve corresponder ao padrão.');
  }
}
