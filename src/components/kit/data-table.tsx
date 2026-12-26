"use client";

import { useState } from "react";
import { TextField } from "./fields";

/** Rows of cells with a header, a filter and click-to-sort columns. */
export function DataTable({ rows }: { rows: string[][] }) {
  const [filter, setFilter] = useState("");
  const [sort, setSort] = useState<{ column: number; down: boolean } | null>(null);
  const [head = [], ...body] = rows;
  const needle = filter.toLowerCase();
  const compare = new Intl.Collator(undefined, { numeric: true }).compare;
  let shown = needle ? body.filter((row) => row.some((cell) => cell.toLowerCase().includes(needle))) : body;
  if (sort) shown = [...shown].sort((a, b) => compare(a[sort.column] ?? "", b[sort.column] ?? "") * (sort.down ? -1 : 1));
  return (
    <div className="stack">
      <TextField label="Filter rows" value={filter} onChange={setFilter} />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {head.map((cell, column) => (
                <th key={column} aria-sort={sort?.column === column ? (sort.down ? "descending" : "ascending") : undefined}>
                  <button type="button" className="sort" onClick={() => setSort({ column, down: sort?.column === column && !sort.down })}>
                    {cell || `Column ${column + 1}`}
                    {sort?.column === column && (sort.down ? " ↓" : " ↑")}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.slice(0, 500).map((row, i) => (
              <tr key={i}>
                {head.map((_, column) => (
                  <td key={column}>{row[column]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted">
        {shown.length.toLocaleString("en-US")} rows{shown.length > 500 && ", showing the first 500"}
      </p>
    </div>
  );
}
