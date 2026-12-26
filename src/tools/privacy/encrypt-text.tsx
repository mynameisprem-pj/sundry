"use client";

import { useState } from "react";
import { AreaField, Button, CopyButton, ErrorNote, messageOf, Note, SelectField, TextField } from "@/components/kit";
import { base64ToBytes, bytesToBase64 } from "@/lib/base64";
import { decryptBytes, encryptBytes } from "@/lib/crypto";

export default function EncryptText() {
  const [mode, setMode] = useState<"lock" | "open">("lock");
  const [text, setText] = useState("");
  const [password, setPassword] = useState("");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const clear = () => {
    setResult("");
    setError("");
  };
  async function run() {
    clear();
    setBusy(true);
    try {
      if (mode === "lock") setResult(bytesToBase64(await encryptBytes(new TextEncoder().encode(text), password)));
      else setResult(new TextDecoder().decode(await decryptBytes(base64ToBytes(text), password)));
    } catch (problem) {
      setError(messageOf(problem));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="stack narrow">
      <SelectField
        label="I want to"
        value={mode}
        choices={{ lock: "Lock a message", open: "Open one" }}
        onChange={(next) => {
          setMode(next);
          setText("");
          clear();
        }}
      />
      <AreaField
        label={mode === "lock" ? "Message" : "Locked message"}
        value={text}
        rows={6}
        onChange={(value) => {
          setText(value);
          clear();
        }}
      />
      <TextField
        label="Password"
        type="password"
        value={password}
        onChange={(value) => {
          setPassword(value);
          clear();
        }}
      />
      <Button variant="primary" className="wide" disabled={!text || !password || busy} onClick={run}>
        {busy ? "Working…" : mode === "lock" ? "Lock message" : "Open message"}
      </Button>
      {error && <ErrorNote>{error}</ErrorNote>}
      {result && (
        <>
          <AreaField label="Result" value={result} rows={6} />
          <CopyButton text={result} variant="primary" />
        </>
      )}
      <Note>Uses AES-256. Send the password a different way from the message. Nobody can recover it if you forget it.</Note>
    </div>
  );
}
