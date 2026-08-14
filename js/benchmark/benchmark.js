import { bruteForceSearch } from '../algorithms/bruteForce.js';
import { buildLps } from '../algorithms/lps.js';
import { kmpSearchWithLps } from '../algorithms/kmp.js';
import { generateInput } from './generators.js';
import { summarize } from './statistics.js';

export const MIN_RELIABLE_TIME_MS = 0.05;

export async function runBenchmark(config, onProgress = () => {}) {
  const {
    sizes, patternMode = 'fixed', patternSize = 16, proportion = 0.1,
    scenario = 'random', runs = 10, warmups = 3, seed = 2025
  } = config;
  const results = [];

  for (let index = 0; index < sizes.length; index += 1) {
    const n = sizes[index];
    const m = patternMode === 'proportional'
      ? Math.max(1, Math.floor(n * proportion))
      : patternSize;
    const input = generateInput({ n, m, scenario, seed: seed + index });

    for (let round = 0; round < warmups; round += 1) {
      bruteForceSearch(input.text, input.pattern);
      const { lps } = buildLps(input.pattern);
      kmpSearchWithLps(input.text, input.pattern, lps);
    }

    const bfTimes = [];
    const lpsTimes = [];
    const searchTimes = [];
    let bfMetrics;
    let lpsMetrics;
    let kmpMetrics;

    for (let round = 0; round < runs; round += 1) {
      let start = performance.now();
      bfMetrics = bruteForceSearch(input.text, input.pattern);
      bfTimes.push(performance.now() - start);

      start = performance.now();
      lpsMetrics = buildLps(input.pattern);
      lpsTimes.push(performance.now() - start);

      start = performance.now();
      kmpMetrics = kmpSearchWithLps(input.text, input.pattern, lpsMetrics.lps);
      searchTimes.push(performance.now() - start);
    }

    if (!samePositions(bfMetrics.occurrences, kmpMetrics.occurrences)) {
      throw new Error(`Resultados divergentes para n=${n}, m=${m}.`);
    }

    const bfTime = summarize(bfTimes);
    const lpsTime = summarize(lpsTimes);
    const searchTime = summarize(searchTimes);
    const totalSamples = lpsTimes.map((value, i) => value + searchTimes[i]);
    const totalTime = summarize(totalSamples);
    const reliable = bfTime.mean >= MIN_RELIABLE_TIME_MS
      && totalTime.mean >= MIN_RELIABLE_TIME_MS;

    results.push({
      n, m, scenario, patternMode,
      bfTime, lpsTime, searchTime, totalTime,
      bfComparisons: bfMetrics.comparisons,
      bfAlignments: bfMetrics.alignments,
      kmpLpsComparisons: lpsMetrics.comparisons,
      kmpSearchComparisons: kmpMetrics.comparisons,
      kmpComparisons: lpsMetrics.comparisons + kmpMetrics.comparisons,
      kmpLpsUpdates: kmpMetrics.lpsUpdates,
      occurrences: bfMetrics.occurrences.length,
      speedup: reliable ? bfTime.mean / totalTime.mean : null,
      reliable
    });

    onProgress({ current: index + 1, total: sizes.length, result: results.at(-1) });
    await new Promise((resolve) => setTimeout(resolve, 0));
  }

  return results;
}

export function calculateGrowth(rows) {
  return rows.slice(1).map((current, index) => {
    const previous = rows[index];
    const bfPredicted = current.patternMode === 'fixed'
      ? current.n / previous.n
      : ((current.n - current.m + 1) * current.m)
        / ((previous.n - previous.m + 1) * previous.m);
    const kmpPredicted = (current.n + current.m) / (previous.n + previous.m);
    const bfMeasured = current.bfComparisons / Math.max(1, previous.bfComparisons);
    const kmpMeasured = current.kmpComparisons / Math.max(1, previous.kmpComparisons);

    return {
      from: previous.n, to: current.n,
      bfPredicted, bfMeasured,
      bfError: percentageError(bfMeasured, bfPredicted),
      kmpPredicted, kmpMeasured,
      kmpError: percentageError(kmpMeasured, kmpPredicted)
    };
  });
}

function percentageError(measured, predicted) {
  return predicted === 0 ? 0 : Math.abs(measured - predicted) / predicted * 100;
}

function samePositions(left, right) {
  return left.length === right.length && left.every((value, index) => value === right[index]);
}
