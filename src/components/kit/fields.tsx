"use client";

import { useId, useState, type ReactNode, type TextareaHTMLAttributes, type InputHTMLAttributes } from "react";

export function Field({ label, hint, children, htmlFor }: { label: string; hint?: string; children: ReactNode; htmlFor?: string }) {
  return (
    <div className="field">
      <label htmlFor={htmlFor}>{label}</label>
      {children}
      {hint && <small>{hint}</small>}
    </div>
  );
}

interface NumberProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  hint?: string;
}

export function NumberField({ label, value, onChange, min, max, step, unit, hint }: NumberProps) {
  const id = useId();
  const [text, setText] = useState(String(value));
  const typed = text === "" ? NaN : Number(text);
  const shown = Object.is(typed, value) ? text : Number.isNaN(value) ? "" : String(value);
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <div className="with-unit">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          value={shown}
          min={min}
          max={max}
          step={step ?? "any"}
          onChange={(event) => {
            setText(event.target.value);
            onChange(event.target.value === "" ? NaN : Number(event.target.value));
          }}
        />
        {unit && <span>{unit}</span>}
      </div>
    </Field>
  );
}

export function RangeField({ label, value, onChange, min, max, step = 1, unit = "", hint }: NumberProps & { min: number; max: number }) {
  const id = useId();
  return (
    <div className="field">
      <div className="range-label">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>
          {value}
          {unit}
        </output>
      </div>
      <input id={id} type="range" value={value} min={min} max={max} step={step} onChange={(event) => onChange(Number(event.target.value))} />
      {hint && <small>{hint}</small>}
    </div>
  );
}

interface SelectProps<K extends string> {
  label: string;
  value: K;
  onChange: (value: K) => void;
  choices: Record<K, string>;
  hint?: string;
}

/** A few short choices show as a segmented control, more become a menu. */
export function SelectField<K extends string>({ label, value, onChange, choices, hint }: SelectProps<K>) {
  const id = useId();
  const entries = Object.entries(choices) as [K, string][];
  const compact = entries.length <= 4 && entries.reduce((sum, [, name]) => sum + name.length, 0) <= 30;
  if (compact) {
    return (
      <fieldset className="field">
        <legend>{label}</legend>
        <div className="segments">
          {entries.map(([key, name]) => (
            <label key={key}>
              <input type="radio" name={id} checked={key === value} onChange={() => onChange(key)} />
              <span>{name}</span>
            </label>
          ))}
        </div>
        {hint && <small>{hint}</small>}
      </fieldset>
    );
  }
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value as K)}>
        {entries.map(([key, name]) => (
          <option key={key} value={key}>
            {name}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function CheckField({ label, value, onChange, hint }: { label: string; value: boolean; onChange: (value: boolean) => void; hint?: string }) {
  return (
    <label className="check">
      <input type="checkbox" checked={value} onChange={(event) => onChange(event.target.checked)} />
      <span>
        {label}
        {hint && <small>{hint}</small>}
      </span>
    </label>
  );
}

type TextProps = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> & {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
};

export function TextField({ label, value, onChange, hint, ...rest }: TextProps) {
  const id = useId();
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <input id={id} type="text" autoComplete="off" {...rest} value={value} onChange={(event) => onChange(event.target.value)} />
    </Field>
  );
}

type AreaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "onChange" | "value"> & {
  label: string;
  value: string;
  onChange?: (value: string) => void;
  hint?: string;
  mono?: boolean;
};

export function AreaField({ label, value, onChange, hint, mono, ...rest }: AreaProps) {
  const id = useId();
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <textarea
        id={id}
        rows={10}
        spellCheck={false}
        {...rest}
        className={mono ? "mono" : undefined}
        value={value}
        readOnly={!onChange}
        onChange={(event) => onChange?.(event.target.value)}
      />
    </Field>
  );
}
