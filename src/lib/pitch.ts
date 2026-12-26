const NAMES = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];

/** Finds the main pitch in a sound by looking for the delay at which it repeats. Returns null when unclear. */
export function detectPitch(samples: Float32Array, sampleRate: number): number | null {
  const energy = samples.reduce((sum, v) => sum + v * v, 0) / samples.length;
  if (Math.sqrt(energy) < 0.01) return null;
  const longest = Math.min(Math.floor(sampleRate / 50), samples.length >> 1);
  const shortest = Math.floor(sampleRate / 1500);
  const size = samples.length - longest;
  const difference = new Float32Array(longest + 1);
  for (let lag = 1; lag <= longest; lag++) for (let i = 0; i < size; i++) difference[lag] += (samples[i] - samples[i + lag]) ** 2;
  let running = 0;
  const score = difference.map((value, lag) => {
    running += value;
    return lag && running ? (value * lag) / running : 1;
  });
  for (let lag = shortest; lag < longest; lag++) {
    if (score[lag] >= 0.15) continue;
    while (lag + 1 < longest && score[lag + 1] < score[lag]) lag++;
    const [a, b, c] = [score[lag - 1], score[lag], score[lag + 1]];
    const bend = a - 2 * b + c;
    return sampleRate / (lag + (bend ? (a - c) / (2 * bend) : 0));
  }
  return null;
}

export function noteFor(frequency: number, a4 = 440) {
  const exact = 69 + 12 * Math.log2(frequency / a4);
  const midi = Math.round(exact);
  return { name: NAMES[((midi % 12) + 12) % 12], octave: Math.floor(midi / 12) - 1, cents: Math.round((exact - midi) * 100) };
}
