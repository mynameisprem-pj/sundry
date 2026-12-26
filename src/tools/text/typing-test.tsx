"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Results } from "@/components/kit";
import { pickOne } from "@/lib/random";
import { useStored } from "@/lib/storage";

const PASSAGES = [
  "The best time to plant a tree was twenty years ago. The second best time is now. Small steps, taken often, carry you further than one great leap you never make.",
  "A good cup of tea takes patience. Boil the water, warm the pot, add the leaves and wait. The kitchen fills with steam, and for a few minutes nothing else needs doing.",
  "The train left the station before sunrise. Fields slid past the window, grey at first, then green, then gold. By the time we reached the coast, the whole carriage was awake.",
  "Libraries are quiet places full of loud ideas. Every shelf holds an argument, a journey or a joke, waiting for someone to open the cover and let it out.",
  "Learning to cook is mostly learning to pay attention. Listen to the onions, smell the spices, taste as you go. The recipe is a map, but you are the one walking.",
];

export default function TypingTest() {
  const [passage, setPassage] = useState(() => pickOne(PASSAGES));
  const [typed, setTyped] = useState("");
  const [started, setStarted] = useState(0);
  const [finished, setFinished] = useState(0);
  const [best, setBest] = useStored("typing-best", 0);
  const box = useRef<HTMLTextAreaElement>(null);
  const right = [...typed].filter((c, i) => c === passage[i]).length;
  const minutes = (finished - started) / 60000;
  const speed = finished ? Math.round(right / 5 / minutes) : 0;

  useEffect(() => {
    if (speed > best) setBest(speed);
  }, [speed, best, setBest]);

  function restart() {
    setPassage(pickOne(PASSAGES.filter((item) => item !== passage)));
    setTyped("");
    setStarted(0);
    setFinished(0);
    box.current?.focus();
  }
  return (
    <div className="stack narrow">
      <p className="typing" aria-label="Text to type">
        {[...passage].map((c, i) => (
          <span key={i} className={i < typed.length ? (typed[i] === c ? "right" : "wrong") : i === typed.length ? "next" : ""}>
            {c}
          </span>
        ))}
      </p>
      <div className="field">
        <label htmlFor="typing">Type the text above</label>
        <textarea
          id="typing"
          ref={box}
          rows={4}
          value={typed}
          readOnly={!!finished}
          spellCheck={false}
          autoCapitalize="off"
          onPaste={(event) => event.preventDefault()}
          onChange={({ target: { value } }) => {
            const now = Date.now();
            if (!started) setStarted(now);
            setTyped(value.slice(0, passage.length));
            if (value.length >= passage.length) setFinished(now);
          }}
        />
      </div>
      {finished > 0 && (
        <Results
          rows={[
            ["Words per minute", speed, "main"],
            ["Accuracy", `${Math.round((right / passage.length) * 100)}%`],
            ["Time", `${((finished - started) / 1000).toFixed(1)} s`],
            ["Your best", Math.max(best, speed)],
          ]}
        />
      )}
      <Button variant={finished ? "primary" : "plain"} onClick={restart}>
        {finished ? "Try again" : "Different text"}
      </Button>
    </div>
  );
}
