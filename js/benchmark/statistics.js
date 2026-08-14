export function summarize(samples) {
  if (!Array.isArray(samples) || samples.length === 0) {
    return { mean: 0, median: 0, stdDev: 0, min: 0, max: 0, used: [] };
  }

  const sorted = [...samples].sort((a, b) => a - b);
  const used = sorted.length >= 3 ? sorted.slice(1, -1) : sorted;
  const mean = used.reduce((sum, value) => sum + value, 0) / used.length;
  const middle = Math.floor(used.length / 2);
  const median = used.length % 2
    ? used[middle]
    : (used[middle - 1] + used[middle]) / 2;
  const variance = used.reduce((sum, value) => sum + (value - mean) ** 2, 0) / used.length;

  return {
    mean,
    median,
    stdDev: Math.sqrt(variance),
    min: sorted[0],
    max: sorted.at(-1),
    used
  };
}
