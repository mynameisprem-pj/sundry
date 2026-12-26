"use client";

import { useState } from "react";
import { TextField } from "@/components/kit";
import { emoji } from "@/lib/emoji";
import { tokenize } from "@/lib/search";

export default function EmojiFinder() {
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState("");
  const words = tokenize(query);
  const found = emoji.filter(({ words: tags }) => words.every((word) => tags.some((tag) => tag.startsWith(word))));
  return (
    <div className="stack">
      <TextField label="Search emoji and symbols" value={query} onChange={setQuery} placeholder="heart, food, arrow, rupee…" />
      <p className="muted" aria-live="polite">
        {copied ? `${copied} copied` : found.length ? "Click one to copy it." : "None found. Try a simpler word."}
      </p>
      <div className="pill-grid">
        {found.map(({ symbol, words: [name] }) => (
          <button key={symbol} type="button" title={name} aria-label={`Copy ${name}`} onClick={() => navigator.clipboard.writeText(symbol).then(() => setCopied(symbol), () => setCopied(""))}>
            {symbol}
          </button>
        ))}
      </div>
    </div>
  );
}
