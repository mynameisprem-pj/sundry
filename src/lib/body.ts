export interface BodyInput {
  units: "metric" | "imperial";
  cm: number;
  kg: number;
  ft: number;
  inch: number;
  lb: number;
}

export const bodySize = ({ units, cm, kg, ft, inch, lb }: BodyInput) =>
  units === "metric" ? { metres: cm / 100, kilos: kg } : { metres: (ft * 12 + inch) * 0.0254, kilos: lb * 0.45359237 };

/** Mifflin-St Jeor estimate of the energy used at rest. */
export const restingCalories = (sex: "male" | "female", kilos: number, cm: number, age: number) => 10 * kilos + 6.25 * cm - 5 * age + (sex === "male" ? 5 : -161);
