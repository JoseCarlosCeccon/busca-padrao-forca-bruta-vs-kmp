const ALPHABET = 'ABCD';

export function seededRandom(seed = 2025) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function generateRandomString(length, seed = 2025, alphabet = ALPHABET) {
  const random = seededRandom(seed);
  let output = '';
  for (let i = 0; i < length; i += 1) {
    output += alphabet[Math.floor(random() * alphabet.length)];
  }
  return output;
}

export function generateInput({ n, m, scenario = 'random', seed = 2025 }) {
  const safeN = Math.max(0, Math.floor(n));
  const safeM = Math.max(1, Math.floor(m));

  if (scenario === 'adversarial') {
    return {
      text: 'A'.repeat(safeN),
      pattern: `${'A'.repeat(Math.max(0, safeM - 1))}B`
    };
  }

  if (scenario === 'periodic') {
    const text = repeatToLength('ABAB', safeN);
    const pattern = repeatToLength('ABAB', safeM);
    return { text, pattern };
  }

  const text = generateRandomString(safeN, seed);
  const pattern = generateRandomString(safeM, seed + 1);
  return { text, pattern };
}

function repeatToLength(unit, length) {
  if (length === 0) return '';
  return unit.repeat(Math.ceil(length / unit.length)).slice(0, length);
}
