"use client";

import { useState } from "react";
import { Button, ErrorNote, Results, Split, TextField, useNow } from "@/components/kit";

/** Seconds, milliseconds or microseconds since 1970, or any date the browser can read. */
export default function TimestampConverter() {
  const [text, setText] = useState(() => String(Math.floor(Date.now() / 1000)));
  const now = useNow(1000);
  const value = text.trim();
  const number = Number(value);
  const digits = value.replace(/^-|\..*$/g, "").length;
  const ms = /^-?\d+(\.\d+)?$/.test(value) ? (digits > 14 ? number / 1000 : digits > 11 ? number : number * 1000) : Date.parse(value);
  const date = new Date(ms);
  const valid = value !== "" && !Number.isNaN(date.getTime());
  const gap = Math.round((ms - now) / 1000);
  const relative = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });
  const [size, unit] = Math.abs(gap) < 60 ? ([1, "second"] as const) : Math.abs(gap) < 3600 ? ([60, "minute"] as const) : Math.abs(gap) < 86400 ? ([3600, "hour"] as const) : ([86400, "day"] as const);
  return (
    <Split>
      <div className="stack">
        <TextField label="Timestamp or date" value={text} onChange={setText} className="mono" hint="Such as 1767225600 or 2026-01-01 09:30" />
        <Button onClick={() => setText(String(Math.floor(Date.now() / 1000)))}>Use now</Button>
        <p className="muted mono">Now: {Math.floor(now / 1000)}</p>
      </div>
      {valid ? (
        <Results
          rows={[
            ["Your time", date.toLocaleString(undefined, { dateStyle: "full", timeStyle: "medium" }), "main"],
            ["UTC", date.toUTCString()],
            ["ISO 8601", date.toISOString()],
            ["Seconds", Math.floor(ms / 1000)],
            ["Milliseconds", Math.round(ms)],
            ["From now", relative.format(Math.round(gap / size), unit)],
          ]}
        />
      ) : (
        value && <ErrorNote>That is not a timestamp or a date I can read.</ErrorNote>
      )}
    </Split>
  );
}
