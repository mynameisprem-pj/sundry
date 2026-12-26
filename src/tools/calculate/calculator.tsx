"use client";

import { useState } from "react";
import { CheckField, TextField } from "@/components/kit";
import { formatNumber } from "@/lib/format";
import { evaluate } from "@/lib/math";

const KEYS = ["sin", "cos", "tan", "(", ")", "ln", "log", "√", "^", "!", "7", "8", "9", "÷", "⌫", "4", "5", "6", "×", "C", "1", "2", "3", "−", "%", "0", ".", "π", "+", "="];
const FUNCTIONS = new Set(["sin", "cos", "tan", "ln", "log", "√"]);

export default function Calculator() {
  const [sum, setSum] = useState("");
  const [degrees, setDegrees] = useState(true);
  const [history, setHistory] = useState<{ sum: string; answer: string }[]>([]);
  let answer = "";
  let problem = "";
  if (sum.trim()) {
    try {
      answer = formatNumber(evaluate(sum, { degrees }), 10);
    } catch (error) {
      problem = (error as Error).message;
    }
  }
  function finish() {
    if (!answer) return;
    setHistory([{ sum, answer }, ...history].slice(0, 12));
    setSum(answer.replace(/,/g, ""));
  }
  function press(key: string) {
    if (key === "C") setSum("");
    else if (key === "⌫") setSum(sum.slice(0, -1));
    else if (key === "=") finish();
    else setSum(sum + (FUNCTIONS.has(key) ? `${key}(` : key));
  }
  return (
    <div className="split">
      <div className="stack">
        <TextField label="Your sum" value={sum} onChange={setSum} onKeyDown={(event) => event.key === "Enter" && finish()} placeholder="Type or tap, such as 200 + 15%" inputMode="text" />
        <p className="calc-answer" aria-live="polite">
          {answer || <span className="muted">{problem || "0"}</span>}
        </p>
        <div className="keypad">
          {KEYS.map((key) => (
            <button key={key} type="button" className={/[\d.]/.test(key) ? "digit" : key === "=" ? "equals" : ""} onClick={() => press(key)} aria-label={{ "⌫": "Delete", C: "Clear", "√": "Square root", "÷": "Divide", "×": "Multiply", "−": "Minus" }[key] ?? key}>
              {key}
            </button>
          ))}
        </div>
        <CheckField label="Angles in degrees" value={degrees} onChange={setDegrees} />
      </div>
      <div className="stack">
        <h2>Earlier sums</h2>
        {history.length ? (
          <ul className="file-list">
            {history.map((item, i) => (
              <li key={i}>
                <span className="file-name muted">{item.sum}</span>
                <button type="button" className="button quiet" style={{ marginLeft: "auto" }} onClick={() => setSum(sum + item.answer.replace(/,/g, ""))}>
                  {item.answer}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">Press = to keep an answer here.</p>
        )}
      </div>
    </div>
  );
}
