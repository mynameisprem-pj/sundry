"use client";

import { useState } from "react";
import { calculate } from "@/components/factories/calculator";
import { defaultsOf, ErrorNote, num, OptionsForm, Results, Split } from "@/components/kit";
import { schedule } from "@/lib/finance";
import { formatMoney, plural } from "@/lib/format";

const options = {
  amount: num("Loan amount", 1000000, { min: 1 }),
  rate: num("Interest per year", 8.5, { min: 0, max: 100, unit: "%" }),
  years: num("Years", 20, { min: 0.1, max: 50 }),
  extra: num("Extra payment each month", 0, { min: 0, hint: "See how much sooner you could finish." }),
};
const span = (months: number) => [months >= 12 && plural(Math.floor(months / 12), "year"), months % 12 && plural(months % 12, "month")].filter(Boolean).join(" ");

export default function EmiCalculator() {
  const [values, setValues] = useState(() => defaultsOf(options));
  const months = Math.max(1, Math.round(values.years * 12));
  const { rows, error } = calculate(
    {
      options,
      compute(v) {
        const base = schedule(v.amount, v.rate, months);
        const plan = schedule(v.amount, v.rate, months, v.extra);
        return [
          ["Each month (EMI)", formatMoney(base.payment), "main"],
          ["Total interest", formatMoney(plan.interest)],
          ["Total you pay", formatMoney(v.amount + plan.interest)],
          ["Finished in", span(plan.months)],
          ...(v.extra ? ([["Interest saved by paying extra", formatMoney(base.interest - plan.interest)]] as [string, string][]) : []),
        ];
      },
    },
    values,
  );
  const plan = error ? null : schedule(values.amount, values.rate, months, values.extra);
  return (
    <div className="stack">
      <Split>
        <OptionsForm options={options} values={values} onChange={setValues} />
        {error ? <ErrorNote>{error}</ErrorNote> : <Results rows={rows} />}
      </Split>
      {plan && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Year</th>
                <th>Loan repaid</th>
                <th>Interest</th>
                <th>Still owed</th>
              </tr>
            </thead>
            <tbody>
              {plan.years.map((year) => (
                <tr key={year.year}>
                  <td>{year.year}</td>
                  <td>{formatMoney(year.principal)}</td>
                  <td>{formatMoney(year.interest)}</td>
                  <td>{formatMoney(year.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
