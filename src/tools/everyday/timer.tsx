"use client";

import { useState } from "react";
import { Actions, Button, NumberField, useCountdown } from "@/components/kit";
import { chime } from "@/lib/beep";
import { formatDuration } from "@/lib/format";

const PRESETS = [1, 3, 5, 10, 15, 30, 60];

export default function Timer() {
  const [time, setTime] = useState({ hours: 0, minutes: 5, seconds: 0 });
  const [done, setDone] = useState(false);
  const length = ((time.hours || 0) * 3600 + (time.minutes || 0) * 60 + (time.seconds || 0)) * 1000;
  const timer = useCountdown(length, () => {
    setDone(true);
    chime();
  });
  function change(next: typeof time) {
    setTime(next);
    setDone(false);
    timer.reset(((next.hours || 0) * 3600 + (next.minutes || 0) * 60 + (next.seconds || 0)) * 1000);
  }
  return (
    <div className="stack narrow">
      <p className="big-number" role="timer">
        {formatDuration(Math.ceil(timer.remaining / 1000) * 1000)}
      </p>
      <p className="center" aria-live="assertive">
        {done && "Time is up"}
      </p>
      {!timer.running && (
        <>
          <div className="row">
            {(["hours", "minutes", "seconds"] as const).map((key) => (
              <NumberField key={key} label={key[0].toUpperCase() + key.slice(1)} value={time[key]} min={0} step={1} onChange={(value) => change({ ...time, [key]: Math.max(0, value) })} />
            ))}
          </div>
          <Actions>
            {PRESETS.map((minutes) => (
              <Button key={minutes} onClick={() => change({ hours: 0, minutes, seconds: 0 })}>
                {minutes} min
              </Button>
            ))}
          </Actions>
        </>
      )}
      <Actions>
        <Button
          variant="primary"
          disabled={!length}
          onClick={() => {
            setDone(false);
            if (timer.running) timer.pause();
            else timer.start();
          }}
        >
          {timer.running ? "Pause" : "Start"}
        </Button>
        <Button
          onClick={() => {
            setDone(false);
            timer.reset();
          }}
        >
          Reset
        </Button>
      </Actions>
    </div>
  );
}
