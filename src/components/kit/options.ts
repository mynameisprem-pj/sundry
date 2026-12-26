/** Declarative form fields. A tool lists its options and OptionsForm draws them. */
interface Base {
  label: string;
  hint?: string;
  /** Hide the field unless this returns true for the current values. */
  when?: (values: Record<string, unknown>) => boolean;
}

export type NumberOption = Base & { kind: "number"; value: number; min?: number; max?: number; step?: number; unit?: string };
export type RangeOption = Base & { kind: "range"; value: number; min: number; max: number; step?: number; unit?: string };
export type PickOption<K extends string = string> = Base & { kind: "pick"; value: K; choices: Record<K, string> };
export type FlagOption = Base & { kind: "flag"; value: boolean };
export type TextOption = Base & {
  kind: "text" | "color" | "date" | "time" | "password" | "datetime-local" | "area";
  value: string;
  placeholder?: string;
};

export type Option = NumberOption | RangeOption | PickOption | FlagOption | TextOption;
export type Options = Record<string, Option>;

type Widen<V> = V extends boolean ? boolean : V;
export type Values<T extends Options> = { [K in keyof T]: Widen<T[K]["value"]> };

type Extra<T extends Option> = Partial<Omit<T, "kind" | "label" | "value">>;

export const num = (label: string, value: number, extra: Extra<NumberOption> = {}): NumberOption => ({ kind: "number", label, value, ...extra });
export const range = (label: string, value: number, min: number, max: number, extra: Extra<RangeOption> = {}): RangeOption => ({
  kind: "range",
  label,
  value,
  min,
  max,
  ...extra,
});
export const pick = <K extends string>(label: string, value: NoInfer<K>, choices: Record<K, string>, extra: Omit<Base, "label"> = {}): PickOption<K> => ({
  kind: "pick",
  label,
  value,
  choices,
  ...extra,
});
export const flag = (label: string, value = false, extra: Omit<Base, "label"> = {}): FlagOption => ({ kind: "flag", label, value, ...extra });

const textual =
  (kind: TextOption["kind"]) =>
  (label: string, value = "", extra: Extra<TextOption> = {}): TextOption => ({ kind, label, value, ...extra });

export const str = textual("text");
export const area = textual("area");
export const color = textual("color");
export const day = textual("date");
export const clock = textual("time");
export const moment = textual("datetime-local");
export const secret = textual("password");

export const defaultsOf = <T extends Options>(options: T) =>
  Object.fromEntries(Object.entries(options).map(([key, option]) => [key, option.value])) as Values<T>;

export const isVisible = (option: Option, values: Record<string, unknown>) => option.when?.(values) ?? true;
