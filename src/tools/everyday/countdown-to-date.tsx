"use client";

import { Results, TextField, useNow } from "@/components/kit";
import { useStored } from "@/lib/storage";

const START = { name: "New Year", when: `${new Date().getFullYear() + 1}-01-01T00:00` };

export default function CountdownToDate() {
  const [event, setEvent] = useStored("countdown", START);
  const now = useNow(1000);
  const target = new Date(event.when).getTime();
  const seconds = Math.floor(Math.abs(target - now) / 1000);
  const unit = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;
  return (
    <div className="stack narrow">
      <div className="row">
        <TextField label="What is it?" value={event.name} onChange={(name) => setEvent({ ...event, name })} />
        <TextField label="When?" type="datetime-local" value={event.when} onChange={(when) => setEvent({ ...event, when })} />
      </div>
      {Number.isNaN(target) ? (
        <p className="muted">Choose a date and time.</p>
      ) : (
        <Results
          rows={[
            [target > now ? `Until ${event.name || "then"}` : `Since ${event.name || "then"}`, unit(Math.floor(seconds / 86400), "day"), "main"],
            ["And", `${unit(Math.floor(seconds / 3600) % 24, "hour")}, ${unit(Math.floor(seconds / 60) % 60, "minute")}, ${unit(seconds % 60, "second")}`],
            ["In weeks", (seconds / 604800).toFixed(1)],
          ]}
        />
      )}
    </div>
  );
}
