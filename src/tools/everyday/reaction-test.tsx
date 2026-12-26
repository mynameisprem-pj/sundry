"use client";

import { useEffect, useRef, useState } from "react";
import { Results } from "@/components/kit";

type Stage = "idle" | "wait" | "go" | "early" | "done";
const words: Record<Stage, string> = { idle: "Click to start", wait: "Wait for green…", go: "Click!", early: "Too soon. Click to try again", done: "Click to go again" };

export default function ReactionTest() {
  const [stage, setStage] = useState<Stage>("idle");
  const [times, setTimes] = useState<number[]>([]);
  const shown = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function press() {
    if (stage === "wait") {
      clearTimeout(timer.current);
      setStage("early");
    } else if (stage === "go") {
      setTimes([Math.round(performance.now() - shown.current), ...times]);
      setStage("done");
    } else {
      setStage("wait");
      timer.current = setTimeout(() => {
        setStage("go");
        requestAnimationFrame(() => (shown.current = performance.now()));
      }, 1500 + Math.random() * 3000);
    }
  }
  return (
    <div className="stack narrow">
      <button type="button" className={`reaction ${stage}`} onPointerDown={press} onKeyDown={(event) => event.key === " " && !event.repeat && press()}>
        {stage === "done" ? `${times[0]} ms` : words[stage]}
        {stage === "done" && <small>{words.done}</small>}
      </button>
      {times.length > 0 && (
        <Results
          rows={[
            ["Average", `${Math.round(times.reduce((a, b) => a + b, 0) / times.length)} ms`],
            ["Best", `${Math.min(...times)} ms`],
            ["Tries", times.length],
          ]}
        />
      )}
      <p className="muted">Most people land between 200 and 300 ms.</p>
    </div>
  );
}
