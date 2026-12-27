export type Report = (label: string, value?: number) => void;

const say = (seconds: number) => (seconds > 90 ? `about ${Math.round(seconds / 60)} min left` : seconds > 20 ? "about a minute left" : "nearly done");

/** Adds an estimate of the time left, once there is enough to judge by. */
export function withTimeLeft(report: Report, now: () => number = Date.now): Report {
  let start: { label: string; value: number; time: number } | null = null;
  return (label, value) => {
    if (value === undefined) {
      start = null;
      return report(label);
    }
    if (!start || start.label !== label || value < start.value) start = { label, value, time: now() };
    const done = value - start.value;
    const seconds = (now() - start.time) / 1000;
    if (seconds < 3 || done < 0.01) return report(label, value);
    report(`${label}, ${say(((1 - value) * seconds) / done)}:`, value);
  };
}
