"use client";

import { useState } from "react";
import { Actions, Button, NumberField, useCountdown } from "@/components/kit";
import { chime } from "@/lib/beep";
import { formatDuration } from "@/lib/format";
import { useStored } from "@/lib/storage";

const START = { work: 25, short: 5, long: 15 };
const names = { work: "Focus", short: "Short break", long: "Long break" };
type Phase = keyof typeof names;

export default function PomodoroTimer() {
  const [lengths, setLengths] = useStored("pomodoro", START);
  const [phase, setPhase] = useState<Phase>("work");
  const [rounds, setRounds] = useState(0);
  const ms = (key: Phase) => Math.max(1, lengths[key] || 1) * 60_000;
  const timer = useCountdown(ms(phase), () => {
    chime();
    const finished = phase === "work" ? rounds + 1 : rounds;
    setRounds(finished);
    go(phase === "work" ? (finished % 4 === 0 ? "long" : "short") : "work");
  });
  function go(next: Phase) {
    setPhase(next);
    timer.reset(ms(next));
  }
  return (
    <div className="stack narrow">
      <div className="center">
        <h2>{names[phase]}</h2>
        <p className="big-number" role="timer">
          {formatDuration(Math.ceil(timer.remaining / 1000) * 1000)}
        </p>
        <p className="muted">
          {rounds} focus {rounds === 1 ? "round" : "rounds"} done
        </p>
      </div>
      <Actions>
        <Button variant="primary" onClick={() => (timer.running ? timer.pause() : timer.start())}>
          {timer.running ? "Pause" : `Start ${names[phase].toLowerCase()}`}
        </Button>
        <Button onClick={() => go(phase === "work" ? "short" : "work")}>Skip</Button>
        <Button onClick={() => timer.reset(ms(phase))}>Reset</Button>
      </Actions>
      <div className="row">
        {(Object.keys(names) as Phase[]).map((key) => (
          <NumberField
            key={key}
            label={names[key]}
            unit="min"
            min={1}
            max={180}
            step={1}
            value={lengths[key] ?? NaN}
            onChange={(value) => {
              setLengths({ ...lengths, [key]: value });
              if (key === phase && !timer.running) timer.reset(Math.max(1, value || 1) * 60_000);
            }}
          />
        ))}
      </div>
    </div>
  );
}
