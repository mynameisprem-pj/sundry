"use client";

import { useState, type ReactNode } from "react";
import { defaultsOf, ErrorNote, isVisible, messageOf, Note, OptionsForm, Results, Split, type Options, type Row, type Values } from "@/components/kit";

interface CalculatorConfig<T extends Options> {
  options: T;
  /** Return the rows to show. Throw an Error with a helpful message for bad input. */
  compute: (values: Values<T>) => Row[];
  note?: ReactNode;
}

export function calculate<T extends Options>({ options, compute }: CalculatorConfig<T>, values: Values<T>): { rows: Row[]; error: string } {
  for (const [key, option] of Object.entries(options)) {
    if (!isVisible(option, values)) continue;
    const value = values[key] as unknown;
    if (option.kind === "number") {
      if (Number.isNaN(value)) return { rows: [], error: `Enter a number for ${option.label.toLowerCase()}.` };
      if (option.min !== undefined && (value as number) < option.min) return { rows: [], error: `${option.label} must be ${option.min} or more.` };
      if (option.max !== undefined && (value as number) > option.max) return { rows: [], error: `${option.label} must be ${option.max} or less.` };
    }
    if ((option.kind === "date" || option.kind === "time" || option.kind === "datetime-local") && !value) {
      return { rows: [], error: `Choose a value for ${option.label.toLowerCase()}.` };
    }
  }
  try {
    return { rows: compute(values), error: "" };
  } catch (error) {
    return { rows: [], error: messageOf(error) };
  }
}

/** A form on one side and live answers on the other. */
export function createCalculator<const T extends Options>(config: CalculatorConfig<T>) {
  return function Calculator() {
    const [values, setValues] = useState(() => defaultsOf(config.options));
    const { rows, error } = calculate(config, values);
    return (
      <Split>
        <OptionsForm options={config.options} values={values} onChange={setValues} />
        <div className="stack">
          {error ? <ErrorNote>{error}</ErrorNote> : <Results rows={rows} />}
          {config.note && <Note>{config.note}</Note>}
        </div>
      </Split>
    );
  };
}
