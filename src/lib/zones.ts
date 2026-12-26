export const localZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

export const allZones = () => [...new Set([localZone(), "UTC", ...Intl.supportedValuesOf("timeZone")])].sort((a, b) => zoneLabel(a).localeCompare(zoneLabel(b)));

const NEW_NAMES: Record<string, string> = { "Asia/Calcutta": "India (Kolkata, Delhi, Mumbai)", "Asia/Kolkata": "India (Kolkata, Delhi, Mumbai)", "Asia/Katmandu": "Kathmandu, Asia", UTC: "UTC" };

/** "America/New_York" reads as "New York, America". */
export function zoneLabel(zone: string): string {
  if (NEW_NAMES[zone]) return NEW_NAMES[zone];
  const [area, ...place] = zone.replace(/_/g, " ").split("/");
  return place.length ? `${place.reverse().join(", ")}, ${area}` : area;
}

/** Minutes the zone is ahead of UTC at a moment. */
export function offsetAt(date: Date, zone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" }).formatToParts(date);
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return Math.round((Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second")) - Math.floor(date.getTime() / 1000) * 1000) / 60000);
}

/** The exact moment when a clock in the zone shows this local date and time. */
export function instantIn(local: string, zone: string): Date {
  const guess = new Date(`${local}Z`);
  const first = new Date(guess.getTime() - offsetAt(guess, zone) * 60000);
  // Check again in case a clock change sits between the guess and the answer.
  return new Date(guess.getTime() - offsetAt(first, zone) * 60000);
}
