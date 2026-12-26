export interface Unit {
  name: string;
  symbol: string;
  /** Multiply by this to reach the base unit. */
  factor: number;
  /** Added after multiplying. Only temperature needs it. */
  offset?: number;
  aliases?: string;
}

const u = (name: string, symbol: string, factor: number, aliases = "", offset = 0): Unit => ({ name, symbol, factor, aliases, offset });

export const unitFamilies = {
  length: [
    u("Millimetres", "mm", 0.001, "millimeter millimeters millimetre"),
    u("Centimetres", "cm", 0.01, "centimeter centimeters centimetre"),
    u("Metres", "m", 1, "meter meters metre"),
    u("Kilometres", "km", 1000, "kilometer kilometers kilometre kms"),
    u("Inches", "in", 0.0254, "inch"),
    u("Feet", "ft", 0.3048, "foot"),
    u("Yards", "yd", 0.9144, "yard"),
    u("Miles", "mi", 1609.344, "mile"),
    u("Nautical miles", "nmi", 1852),
    u("Micrometres", "µm", 1e-6, "um micron microns"),
  ],
  weight: [
    u("Milligrams", "mg", 1e-6, "milligram"),
    u("Grams", "g", 0.001, "gram gm gms"),
    u("Kilograms", "kg", 1, "kilogram kilo kilos kgs"),
    u("Tonnes", "t", 1000, "tonne"),
    u("Quintals", "q", 100, "quintal"),
    u("Ounces", "oz", 0.028349523125, "ounce"),
    u("Pounds", "lb", 0.45359237, "pound lbs"),
    u("Stone", "st", 6.35029318),
    u("US tons", "ton", 907.18474),
    u("Tola", "tola", 0.0116638038),
    u("Carats", "ct", 0.0002, "carat"),
  ],
  temperature: [
    u("Celsius", "°C", 1, "c celcius centigrade", 0),
    u("Fahrenheit", "°F", 5 / 9, "f farenheit", -160 / 9),
    u("Kelvin", "K", 1, "k", -273.15),
  ],
  area: [
    u("Square centimetres", "cm²", 1e-4, "cm2 sqcm"),
    u("Square metres", "m²", 1, "m2 sqm"),
    u("Square kilometres", "km²", 1e6, "km2"),
    u("Hectares", "ha", 1e4, "hectare"),
    u("Square inches", "in²", 0.00064516, "in2"),
    u("Square feet", "ft²", 0.09290304, "ft2 sqft"),
    u("Square yards", "yd²", 0.83612736, "yd2 gaj"),
    u("Acres", "ac", 4046.8564224, "acre"),
    u("Square miles", "mi²", 2589988.110336, "mi2"),
  ],
  volume: [
    u("Millilitres", "ml", 0.001, "milliliter milliliters millilitre"),
    u("Litres", "L", 1, "l liter liters litre"),
    u("Cubic metres", "m³", 1000, "m3"),
    u("US teaspoons", "tsp", 0.00492892159375, "teaspoon teaspoons"),
    u("US tablespoons", "tbsp", 0.01478676478125, "tablespoon tablespoons"),
    u("US fluid ounces", "fl oz", 0.0295735295625, "floz"),
    u("US cups", "cup", 0.2365882365, "cups"),
    u("US pints", "pt", 0.473176473, "pint pints"),
    u("US quarts", "qt", 0.946352946, "quart quarts"),
    u("US gallons", "gal", 3.785411784, "gallon gallons"),
    u("Imperial pints", "imp pt", 0.56826125),
    u("Imperial gallons", "imp gal", 4.54609),
    u("Cubic feet", "ft³", 28.316846592, "ft3"),
  ],
  speed: [
    u("Metres per second", "m/s", 1, "mps"),
    u("Kilometres per hour", "km/h", 1 / 3.6, "kmh kph kmph"),
    u("Miles per hour", "mph", 0.44704),
    u("Knots", "kn", 1852 / 3600, "knot"),
    u("Feet per second", "ft/s", 0.3048, "fps"),
    u("Mach (sea level)", "Ma", 340.29, "mach"),
  ],
  data: [
    u("Bits", "bit", 0.125, "bits"),
    u("Bytes", "B", 1, "byte"),
    u("Kilobytes", "KB", 1e3, "kilobyte"),
    u("Megabytes", "MB", 1e6, "megabyte"),
    u("Gigabytes", "GB", 1e9, "gigabyte"),
    u("Terabytes", "TB", 1e12, "terabyte"),
    u("Kibibytes", "KiB", 1024),
    u("Mebibytes", "MiB", 1024 ** 2),
    u("Gibibytes", "GiB", 1024 ** 3),
    u("Tebibytes", "TiB", 1024 ** 4),
    u("Megabits", "Mbit", 125_000, "megabit"),
    u("Gigabits", "Gbit", 125_000_000, "gigabit"),
  ],
  time: [
    u("Milliseconds", "ms", 0.001, "millisecond"),
    u("Seconds", "s", 1, "second sec secs"),
    u("Minutes", "min", 60, "minute mins"),
    u("Hours", "h", 3600, "hour hr hrs"),
    u("Days", "d", 86400, "day"),
    u("Weeks", "wk", 604800, "week"),
    u("Months (average)", "mo", 2629746, "month months"),
    u("Years (average)", "yr", 31556952, "year years"),
  ],
  pressure: [
    u("Pascals", "Pa", 1, "pascal"),
    u("Kilopascals", "kPa", 1000),
    u("Bar", "bar", 1e5),
    u("PSI", "psi", 6894.757293168),
    u("Atmospheres", "atm", 101325),
    u("Millimetres of mercury", "mmHg", 133.322387415),
  ],
  energy: [
    u("Joules", "J", 1, "joule"),
    u("Kilojoules", "kJ", 1000),
    u("Calories", "cal", 4.184, "calorie"),
    u("Kilocalories", "kcal", 4184),
    u("Watt hours", "Wh", 3600),
    u("Kilowatt hours", "kWh", 3.6e6),
    u("British thermal units", "BTU", 1055.05585262),
    u("Foot-pounds", "ft·lb", 1.3558179483314),
  ],
  power: [
    u("Watts", "W", 1, "watt"),
    u("Kilowatts", "kW", 1000, "kilowatt"),
    u("Megawatts", "MW", 1e6),
    u("Mechanical horsepower", "hp", 745.6998715822702, "horsepower"),
    u("Metric horsepower", "PS", 735.49875, "bhp"),
    u("BTU per hour", "BTU/h", 0.29307107017),
    u("Tons of cooling", "TR", 3516.8528420667),
  ],
  angle: [
    u("Degrees", "°", 1, "deg degree"),
    u("Radians", "rad", 180 / Math.PI, "radian"),
    u("Gradians", "gon", 0.9, "grad"),
    u("Arcminutes", "′", 1 / 60, "arcmin"),
    u("Arcseconds", "″", 1 / 3600, "arcsec"),
    u("Turns", "turn", 360),
  ],
  force: [
    u("Newtons", "N", 1, "newton"),
    u("Kilonewtons", "kN", 1000),
    u("Kilogram-force", "kgf", 9.80665),
    u("Pound-force", "lbf", 4.4482216152605),
    u("Dynes", "dyn", 1e-5, "dyne"),
  ],
} satisfies Record<string, Unit[]>;

export type UnitFamily = keyof typeof unitFamilies;

export const convertUnit = (value: number, from: Unit, to: Unit) =>
  (value * from.factor + (from.offset ?? 0) - (to.offset ?? 0)) / to.factor;

const names = (unit: Unit) => [unit.symbol.toLowerCase(), unit.name.toLowerCase(), ...(unit.aliases ?? "").split(" ")];

export function findUnits(from: string, to: string): [Unit, Unit] | null {
  const a = from.trim();
  const b = to.trim();
  const find = (units: Unit[], text: string) =>
    units.find((unit) => unit.symbol === text) ?? units.find((unit) => names(unit).includes(text.toLowerCase()));
  for (const units of Object.values(unitFamilies) as Unit[][]) {
    const x = find(units, a);
    const y = find(units, b);
    if (a && b && x && y) return [x, y];
  }
  return null;
}
