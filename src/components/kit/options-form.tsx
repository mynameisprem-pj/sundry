"use client";

import { AreaField, CheckField, NumberField, RangeField, SelectField, TextField } from "./fields";
import { isVisible, type Options, type Values } from "./options";

interface Props<T extends Options> {
  options: T;
  values: Values<T>;
  onChange: (values: Values<T>) => void;
}

export function OptionsForm<T extends Options>({ options, values, onChange }: Props<T>) {
  const set = (key: string, value: unknown) => onChange({ ...values, [key]: value });
  return (
    <div className="options">
      {Object.entries(options).map(([key, option]) => {
        if (!isVisible(option, values)) return null;
        const value = values[key];
        const common = { label: option.label, hint: option.hint };
        switch (option.kind) {
          case "number":
            return <NumberField key={key} {...common} {...option} value={value as number} onChange={(next) => set(key, next)} />;
          case "range":
            return <RangeField key={key} {...common} {...option} value={value as number} onChange={(next) => set(key, next)} />;
          case "pick":
            return <SelectField key={key} {...common} choices={option.choices} value={value as string} onChange={(next) => set(key, next)} />;
          case "flag":
            return <CheckField key={key} {...common} value={value as boolean} onChange={(next) => set(key, next)} />;
          case "area":
            return <AreaField key={key} {...common} rows={5} placeholder={option.placeholder} value={value as string} onChange={(next) => set(key, next)} />;
          default:
            return (
              <TextField
                key={key}
                {...common}
                type={option.kind}
                placeholder={option.placeholder}
                value={value as string}
                onChange={(next) => set(key, next)}
              />
            );
        }
      })}
    </div>
  );
}
