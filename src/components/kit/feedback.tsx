"use client";

import type { ReactNode } from "react";

export const messageOf = (error: unknown) =>
  error instanceof Error && error.message ? error.message : "Something went wrong. Please try again.";

export const ErrorNote = ({ children }: { children: ReactNode }) => (
  <p className="error-note" role="alert">
    {children}
  </p>
);

export const Note = ({ children }: { children: ReactNode }) => <p className="note">{children}</p>;

export function Progress({ value, label }: { value?: number; label: string }) {
  return (
    <div className="progress" role="status">
      <span>
        {label}
        {value !== undefined && ` ${Math.round(value * 100)}%`}
      </span>
      <progress max={1} value={value} aria-label={label} />
    </div>
  );
}

export type Row = [label: string, value: ReactNode, main?: "main"];

/** Results of a calculation. Rows marked "main" are the answer and show large. */
export function Results({ rows }: { rows: Row[] }) {
  const main = rows.filter((row) => row[2]);
  const rest = rows.filter((row) => !row[2]);
  return (
    <div className="results" aria-live="polite">
      {main.map(([label, value]) => (
        <div key={label} className="result-main">
          <span>{label}</span>
          <strong>{value}</strong>
        </div>
      ))}
      {rest.length > 0 && (
        <dl>
          {rest.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

export const Split = ({ children }: { children: ReactNode }) => <div className="split">{children}</div>;
