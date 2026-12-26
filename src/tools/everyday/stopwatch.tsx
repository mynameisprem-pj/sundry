"use client";

import { useState } from "react";
import { Actions, Button, useNow } from "@/components/kit";
import { formatDuration } from "@/lib/format";

const exact = (ms: number) => `${formatDuration(ms)}.${String(Math.floor(ms / 10) % 100).padStart(2, "0")}`;

export default function Stopwatch() {
  const [since, setSince] = useState<number | null>(null);
  const [banked, setBanked] = useState(0);
  const [laps, setLaps] = useState<number[]>([]);
  const now = useNow(33, since !== null);
  const elapsed = banked + (since === null ? 0 : Math.max(0, now - since));
  return (
    <div className="stack narrow">
      <p className="big-number" role="timer">
        {exact(elapsed)}
      </p>
      <Actions>
        <Button
          variant="primary"
          onClick={() => {
            if (since === null) setSince(Date.now());
            else {
              setBanked(banked + Date.now() - since);
              setSince(null);
            }
          }}
        >
          {since === null ? (elapsed ? "Resume" : "Start") : "Stop"}
        </Button>
        {since !== null ? (
          <Button onClick={() => setLaps([elapsed, ...laps])}>Lap</Button>
        ) : (
          <Button
            disabled={!elapsed}
            onClick={() => {
              setBanked(0);
              setLaps([]);
            }}
          >
            Reset
          </Button>
        )}
      </Actions>
      {laps.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Lap</th>
              <th>Time</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {laps.map((lap, i) => (
              <tr key={lap}>
                <td>{laps.length - i}</td>
                <td>{exact(lap - (laps[i + 1] ?? 0))}</td>
                <td>{exact(lap)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
