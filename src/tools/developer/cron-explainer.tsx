"use client";

import { useState } from "react";
import { Actions, Button, ErrorNote, Results, TextField } from "@/components/kit";
import { nextRuns } from "@/lib/cron";
import { useJob } from "@/components/kit";

const EXAMPLES = { "Every 15 minutes": "*/15 * * * *", "Weekdays at 9": "0 9 * * 1-5", "First of the month": "0 0 1 * *", "Sunday night": "30 23 * * 0" };

export default function CronExplainer() {
  const [text, setText] = useState("0 9 * * 1-5");
  const { data, error } = useJob(async () => {
    const runs = nextRuns(text, new Date(), 5);
    const { default: cronstrue } = await import("cronstrue");
    return { words: cronstrue.toString(text.trim(), { use24HourTimeFormat: false }), runs };
  }, [text]);
  return (
    <div className="stack narrow">
      <TextField label="Cron schedule" value={text} onChange={setText} className="mono" hint="Minute, hour, day of month, month, day of week" />
      <Actions>
        {Object.entries(EXAMPLES).map(([name, value]) => (
          <Button key={name} onClick={() => setText(value)}>
            {name}
          </Button>
        ))}
      </Actions>
      {error && <ErrorNote>{error}</ErrorNote>}
      {data && (
        <Results
          rows={[
            ["Runs", data.words, "main"],
            ...data.runs.map((run, i): [string, string] => [i ? `Then (${i + 1})` : "Next, in your time zone", run.toLocaleString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" })]),
          ]}
        />
      )}
    </div>
  );
}
