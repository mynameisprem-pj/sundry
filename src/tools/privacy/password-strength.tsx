"use client";

import { useState } from "react";
import { Button, CheckField, ErrorNote, messageOf, Results, TextField } from "@/components/kit";
import { hashText } from "@/lib/crypto";
import { estimateBits, timeToGuess } from "@/lib/passwords";

/** Sends only the first 5 characters of the hash, so the service never learns the password. */
async function timesLeaked(password: string): Promise<number> {
  const hash = (await hashText(password, "SHA-1")).toUpperCase();
  const response = await fetch(`https://api.pwnedpasswords.com/range/${hash.slice(0, 5)}`, { headers: { "Add-Padding": "true" } }).catch(() => null);
  if (!response?.ok) throw new Error("The leak check is not available right now.");
  const line = (await response.text()).split("\n").find((row) => row.startsWith(hash.slice(5)));
  return Number(line?.split(":")[1] ?? 0);
}

export default function PasswordStrength() {
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [leaks, setLeaks] = useState<number | null>(null);
  const [error, setError] = useState("");
  const { bits, advice } = estimateBits(password);
  const label = bits < 35 ? "Weak" : bits < 55 ? "Fair" : bits < 75 ? "Good" : "Strong";
  return (
    <div className="stack narrow">
      <TextField
        label="Password"
        type={show ? "text" : "password"}
        value={password}
        autoComplete="off"
        onChange={(value) => {
          setPassword(value);
          setLeaks(null);
          setError("");
        }}
      />
      <CheckField label="Show it" value={show} onChange={setShow} />
      {password && (
        <>
          <progress max={90} value={Math.min(90, bits)} aria-label="Strength" />
          <Results
            rows={[
              ["Strength", label, "main"],
              ["Time to guess", timeToGuess(bits)],
              ["Length", password.length],
            ]}
          />
          {advice.map((tip) => (
            <p key={tip}>{tip}</p>
          ))}
          <Button
            onClick={async () => {
              setError("");
              try {
                setLeaks(await timesLeaked(password));
              } catch (problem) {
                setError(messageOf(problem));
              }
            }}
          >
            Check known leaks
          </Button>
          {leaks !== null && (leaks ? <ErrorNote>This password has appeared in leaks {leaks.toLocaleString("en-US")} times. Do not use it.</ErrorNote> : <p>It is not in any known leak.</p>)}
          {error && <ErrorNote>{error}</ErrorNote>}
        </>
      )}
    </div>
  );
}
