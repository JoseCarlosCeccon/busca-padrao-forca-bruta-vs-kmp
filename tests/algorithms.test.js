import test from 'node:test';
import assert from 'node:assert/strict';
import { bruteForceSearch, createBruteForceTrace } from '../js/algorithms/bruteForce.js';
import { buildLps } from '../js/algorithms/lps.js';
import { kmpSearch } from '../js/algorithms/kmp.js';
import { generateInput } from '../js/benchmark/generators.js';
import { summarize } from '../js/benchmark/statistics.js';
import { runBenchmark } from '../js/benchmark/benchmark.js';

const cases = [
  ['padrão no início', 'ABCDEF', 'ABC', [0]],
  ['padrão no final', 'ABCDEF', 'DEF', [3]],
  ['padrão no meio', 'XXABCYY', 'ABC', [2]],
  ['padrão inexistente', 'ABCDEFGHIJKLMNOP', 'XYZ', []],
  ['múltiplas ocorrências', 'ABCXXABCYYABC', 'ABC', [0, 5, 10]],
  ['ocorrências sobrepostas', 'AAAAA', 'AAA', [0, 1, 2]],
  ['padrão maior que o texto', 'AB', 'ABCD', []],
  ['texto com um caractere', 'A', 'A', [0]],
  ['padrão com um caractere', 'BANANA', 'A', [1, 3, 5]],
  ['strings repetitivas', 'AAAAAAAAAAB', 'AAAAB', [6]],
  ['exemplo clássico', 'ABABDABACDABABCABAB', 'ABABCABAB', [10]]
];

for (const [name, text, pattern, expected] of cases) {
  test(name, () => {
    const bf = bruteForceSearch(text, pattern);
    const kmp = kmpSearch(text, pattern);
    assert.deepEqual(bf.occurrences, expected);
    assert.deepEqual(kmp.occurrences, expected);
    assert.deepEqual(bf.occurrences, kmp.occurrences);
  });
}

test('LPS do exemplo clássico é construída corretamente', () => {
  assert.deepEqual(buildLps('ABABCABAB').lps, [0, 0, 1, 2, 0, 1, 2, 3, 4]);
});

test('padrão vazio é rejeitado', () => {
  assert.throws(() => bruteForceSearch('ABC', ''), /não pode ser vazio/);
  assert.throws(() => kmpSearch('ABC', ''), /não pode ser vazio/);
});

test('trace da força bruta termina com as mesmas ocorrências', () => {
  const trace = createBruteForceTrace('AAAAA', 'AAA');
  assert.deepEqual(trace.at(-1).occurrences, [0, 1, 2]);
});

test('gerador aleatório é reprodutível', () => {
  assert.deepEqual(
    generateInput({ n: 100, m: 8, scenario: 'random', seed: 42 }),
    generateInput({ n: 100, m: 8, scenario: 'random', seed: 42 })
  );
});

test('estatística descarta um mínimo e um máximo', () => {
  const result = summarize([100, 1, 2, 3, 4, 5, 6, 7, 8, 0]);
  assert.deepEqual(result.used, [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.equal(result.mean, 4.5);
});

test('benchmark executa medições reais e valida os algoritmos', async () => {
  const rows = await runBenchmark({
    sizes: [100, 200], patternMode: 'fixed', patternSize: 8,
    scenario: 'adversarial', warmups: 1, runs: 4
  });
  assert.equal(rows.length, 2);
  assert.equal(rows[0].bfTime.used.length, 2);
  assert.ok(rows[0].bfComparisons > rows[0].kmpComparisons);
  assert.equal(rows[0].occurrences, 0);
});

test('contadores refletem o pior cenário repetitivo', () => {
  const bf = bruteForceSearch('AAAAAAAAAA', 'AAAAB');
  const kmp = kmpSearch('AAAAAAAAAA', 'AAAAB');
  assert.equal(bf.alignments, 6);
  assert.equal(bf.comparisons, 30);
  assert.equal(bf.occurrences.length, 0);
  assert.ok(kmp.totalComparisons < bf.comparisons);
});

test('texto vazio é válido e produz zero ocorrências', () => {
  assert.deepEqual(bruteForceSearch('', 'A').occurrences, []);
  assert.deepEqual(kmpSearch('', 'A').occurrences, []);
});
