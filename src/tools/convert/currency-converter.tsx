"use client";

import { ArrowLeftRight } from "lucide-react";
import { useState } from "react";
import { Button, ErrorNote, Note, NumberField, Progress, Results, SelectField, Split, useJob, type Row } from "@/components/kit";
import { formatMoney } from "@/lib/format";
import { useStored } from "@/lib/storage";

const names = new Intl.DisplayNames(undefined, { type: "currency" });
const START = { from: "USD", to: "INR" };
const COMMON = ["INR", "USD", "EUR", "GBP", "AED", "JPY", "AUD", "CAD", "SGD"];

export default function CurrencyConverter() {
  const [amount, setAmount] = useState(1);
  const [pair, setPair] = useStored("currency", START);
  const { data, error } = useJob(async () => {
    const response = await fetch("https://open.er-api.com/v6/latest/USD").catch(() => null);
    if (!response?.ok) throw new Error("Today's rates could not be loaded. Check your connection and refresh.");
    return (await response.json()) as { rates: Record<string, number>; time_last_update_unix: number };
  }, []);
  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Progress label="Getting today's rates" />;

  const { rates } = data;
  const choices = Object.fromEntries(Object.keys(rates).sort().map((code) => [code, `${code}, ${names.of(code) ?? code}`]));
  const convert = (code: string) => (amount / rates[pair.from]) * rates[code];
  const rows: Row[] = Number.isNaN(amount)
    ? []
    : [
        [`${formatMoney(amount)} ${pair.from} is`, `${formatMoney(convert(pair.to))} ${pair.to}`, "main"],
        [`1 ${pair.from}`, `${(rates[pair.to] / rates[pair.from]).toPrecision(6)} ${pair.to}`],
        ...COMMON.filter((code) => code !== pair.from && code !== pair.to).map((code): Row => [names.of(code) ?? code, `${formatMoney(convert(code))} ${code}`]),
      ];
  return (
    <Split>
      <div className="stack">
        <NumberField label="Amount" value={amount} onChange={setAmount} />
        <SelectField label="From" value={pair.from} onChange={(from) => setPair({ ...pair, from })} choices={choices} />
        <Button onClick={() => setPair({ from: pair.to, to: pair.from })}>
          <ArrowLeftRight aria-hidden />
          Swap
        </Button>
        <SelectField label="To" value={pair.to} onChange={(to) => setPair({ ...pair, to })} choices={choices} />
      </div>
      <div className="stack">
        <Results rows={rows} />
        <Note>
          Rates from <a href="https://www.exchangerate-api.com">ExchangeRate-API</a>, updated {new Date(data.time_last_update_unix * 1000).toLocaleDateString()}. Banks and cards charge a little more.
        </Note>
      </div>
    </Split>
  );
}
