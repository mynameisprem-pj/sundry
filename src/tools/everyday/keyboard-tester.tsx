"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/kit";

const ROWS = [
  "Escape F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12",
  "Backquote Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus Equal Backspace",
  "Tab KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft BracketRight Backslash",
  "CapsLock KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote Enter",
  "ShiftLeft KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash ShiftRight",
  "ControlLeft MetaLeft AltLeft Space AltRight ControlRight ArrowLeft ArrowUp ArrowDown ArrowRight",
].map((row) => row.split(" "));
const LABELS: Record<string, string> = { Backquote: "`", Minus: "-", Equal: "=", BracketLeft: "[", BracketRight: "]", Backslash: "\\", Semicolon: ";", Quote: "'", Comma: ",", Period: ".", Slash: "/", ArrowLeft: "←", ArrowRight: "→", ArrowUp: "↑", ArrowDown: "↓", Escape: "Esc", Backspace: "⌫", CapsLock: "Caps", MetaLeft: "⌘/Win", Space: "Space" };
const label = (code: string) => LABELS[code] ?? code.replace(/^(Key|Digit)/, "").replace(/(Left|Right)$/, "");

export default function KeyboardTester() {
  const [down, setDown] = useState<Set<string>>(new Set());
  const [tested, setTested] = useState<Set<string>>(new Set());
  const [last, setLast] = useState<{ key: string; code: string } | null>(null);
  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      event.preventDefault();
      setLast({ key: event.key, code: event.code });
      setDown((keys) => new Set(keys).add(event.code));
      setTested((keys) => new Set(keys).add(event.code));
    };
    const release = (event: KeyboardEvent) =>
      setDown((keys) => {
        const next = new Set(keys);
        next.delete(event.code);
        return next;
      });
    const blur = () => setDown(new Set());
    window.addEventListener("keydown", press, true);
    window.addEventListener("keyup", release, true);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", press, true);
      window.removeEventListener("keyup", release, true);
      window.removeEventListener("blur", blur);
    };
  }, []);
  return (
    <div className="stack">
      <p aria-live="polite">{last ? `You pressed ${last.key === " " ? "Space" : last.key} (${last.code})` : "Press every key. Working keys turn yellow."}</p>
      <div className="keyboard">
        {ROWS.map((row, i) => (
          <div key={i}>
            {row.map((code) => (
              <kbd key={code} className={`${down.has(code) ? "down" : tested.has(code) ? "tested" : ""} ${code === "Space" ? "space" : ""}`}>
                {label(code)}
              </kbd>
            ))}
          </div>
        ))}
      </div>
      <p className="muted">{tested.size} keys tested. Your system may keep a few for itself, such as the brightness keys.</p>
      <Button onClick={() => setTested(new Set())} style={{ justifySelf: "start" }}>
        Start again
      </Button>
    </div>
  );
}
