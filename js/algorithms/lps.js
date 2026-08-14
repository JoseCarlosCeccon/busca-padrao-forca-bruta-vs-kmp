/** Constrói a tabela LPS em Θ(m), registrando comparações de caracteres. */
export function buildLps(pattern) {
  validatePattern(pattern);
  const lps = new Array(pattern.length).fill(0);
  let comparisons = 0;
  let len = 0;
  let i = 1;

  while (i < pattern.length) {
    comparisons += 1;
    if (pattern[i] === pattern[len]) {
      len += 1;
      lps[i] = len;
      i += 1;
    } else if (len > 0) {
      len = lps[len - 1];
    } else {
      lps[i] = 0;
      i += 1;
    }
  }

  return { lps, comparisons };
}

export function createLpsTrace(pattern) {
  validatePattern(pattern);
  const lps = new Array(pattern.length).fill(0);
  const steps = [{
    type: 'initialize', i: 0, len: 0, lps: [...lps], comparisons: 0,
    prefix: '—', suffix: '—', message: 'LPS[0] = 0 por definição.'
  }];
  let comparisons = 0;
  let len = 0;
  let i = 1;

  while (i < pattern.length) {
    comparisons += 1;
    const comparedLen = len;
    if (pattern[i] === pattern[len]) {
      len += 1;
      lps[i] = len;
      steps.push(makeStep('match', i,
        `Caracteres iguais: LPS[${i}] recebe ${len}.`, comparedLen));
      i += 1;
    } else if (len > 0) {
      const previous = len;
      len = lps[len - 1];
      steps.push(makeStep('fallback', i,
        `Mismatch: reaproveite LPS[${previous - 1}] e tente len = ${len}.`, comparedLen));
    } else {
      lps[i] = 0;
      steps.push(makeStep('zero', i,
        `Sem prefixo reutilizável: LPS[${i}] = 0.`, comparedLen));
      i += 1;
    }
  }

  steps.push({
    type: 'done', i: -1, len, lps: [...lps], comparisons,
    prefix: '—', suffix: '—', message: 'Tabela LPS concluída.'
  });
  return steps;

  function makeStep(type, index, message, comparedLen) {
    const value = lps[index];
    return {
      type, i: index, len, comparedLen, lps: [...lps], comparisons, message,
      prefix: value > 0 ? pattern.slice(0, value) : '—',
      suffix: value > 0 ? pattern.slice(index - value + 1, index + 1) : '—'
    };
  }
}

function validatePattern(pattern) {
  if (typeof pattern !== 'string') throw new TypeError('O padrão deve ser uma string.');
  if (pattern.length === 0) throw new RangeError('O padrão não pode ser vazio.');
}
