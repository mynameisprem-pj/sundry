/** World Meteorological Organization codes, grouped in plain words. */
const GROUPS: [codes: number[], text: string][] = [
  [[0], "Clear"],
  [[1, 2], "Partly cloudy"],
  [[3], "Cloudy"],
  [[45, 48], "Fog"],
  [[51, 53, 55, 56, 57], "Drizzle"],
  [[61, 63, 66, 80, 81], "Rain"],
  [[65, 67, 82], "Heavy rain"],
  [[71, 73, 75, 77, 85, 86], "Snow"],
  [[95, 96, 99], "Thunderstorm"],
];

export const describeWeather = (code: number) => GROUPS.find(([codes]) => codes.includes(code))?.[1] ?? "Mixed";
