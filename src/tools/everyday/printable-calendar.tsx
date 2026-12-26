"use client";

import { Printer } from "lucide-react";
import { useState } from "react";
import { Button, NumberField, SelectField } from "@/components/kit";
import { printHtml } from "@/lib/print";

const pad = (n: number) => String(n).padStart(2, "0");

function monthGrid(year: number, month: number, monday: boolean): (number | null)[] {
  const first = new Date(year, month, 1).getDay();
  const blank = monday ? (first + 6) % 7 : first;
  const days = new Date(year, month + 1, 0).getDate();
  const cells = [...Array<null>(blank).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  return cells;
}

export default function PrintableCalendar() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(String(today.getMonth()));
  const [start, setStart] = useState<"mon" | "sun">("mon");
  const safeYear = year >= 1900 && year <= 2200 ? Math.floor(year) : today.getFullYear();
  const cells = monthGrid(safeYear, Number(month), start === "mon");
  // 1 January 2024 was a Monday.
  const names = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, (start === "mon" ? 1 : 7) + i).toLocaleDateString(undefined, { weekday: "short" }));
  const monthName = (i: number) => new Date(2024, i, 1).toLocaleDateString(undefined, { month: "long" });
  const isToday = (day: number | null) => day === today.getDate() && Number(month) === today.getMonth() && safeYear === today.getFullYear();
  return (
    <div className="stack narrow">
      <div className="options">
        <SelectField label="Month" value={month} onChange={setMonth} choices={Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`m${i}`.slice(1), monthName(i)]))} />
        <NumberField label="Year" value={year} onChange={setYear} min={1900} max={2200} step={1} />
        <SelectField label="Week starts on" value={start} onChange={setStart} choices={{ mon: "Monday", sun: "Sunday" }} />
      </div>
      <h2>
        {monthName(Number(month))} {safeYear}
      </h2>
      <div className="month">
        {names.map((name) => (
          <b key={name}>{name}</b>
        ))}
        {cells.map((day, i) => (
          <span key={i} className={isToday(day) ? "today" : ""}>
            {day && <time dateTime={`${safeYear}-${pad(Number(month) + 1)}-${pad(day)}`}>{day}</time>}
          </span>
        ))}
      </div>
      <Button
        variant="primary"
        onClick={() =>
          printHtml(
            `<h1>${monthName(Number(month))} ${safeYear}</h1><div class="m">${names.map((name) => `<b>${name}</b>`).join("")}${cells.map((day) => `<span>${day ?? ""}</span>`).join("")}</div>`,
            "@page{size:landscape;margin:12mm}.m{display:grid;grid-template-columns:repeat(7,1fr);border:1px solid #888;border-width:1px 0 0 1px}.m>*{padding:6px 8px;border:1px solid #888;border-width:0 1px 1px 0}.m span{height:88px}",
          )
        }
      >
        <Printer aria-hidden />
        Print this month
      </Button>
    </div>
  );
}
