export function summarise(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  const sum = values.reduce((a, b) => a + b, 0);
  const mean = sum / values.length;
  const middle = sorted.length >> 1;
  const counts = new Map<number, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  const top = Math.max(...counts.values());
  const squares = values.reduce((total, value) => total + (value - mean) ** 2, 0);
  return {
    sum,
    mean,
    median: sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2,
    modes: top > 1 ? [...counts].filter(([, count]) => count === top).map(([value]) => value) : [],
    min: sorted[0],
    max: sorted[sorted.length - 1],
    deviation: Math.sqrt(squares / values.length),
    sampleDeviation: Math.sqrt(squares / (values.length - 1)),
  };
}

export function gcd(a: bigint, b: bigint): bigint {
  while (b) [a, b] = [b, a % b];
  return a < 0n ? -a : a;
}

export function primeFactors(value: number): number[] {
  const factors: number[] = [];
  let left = value;
  for (let divisor = 2; divisor * divisor <= left; divisor += divisor === 2 ? 1 : 2) {
    while (left % divisor === 0) {
      factors.push(divisor);
      left /= divisor;
    }
  }
  if (left > 1) factors.push(left);
  return factors;
}
