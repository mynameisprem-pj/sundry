"use client";

import { useEffect, useState } from "react";
import { AreaField, ErrorNote, Split, TextField } from "@/components/kit";

interface Match {
  at: number;
  text: string;
  groups: string[];
}

/** Matching runs in a worker with a time limit, because some patterns never finish. */
const WORKER = `onmessage=({data:{pattern,flags,text}})=>{try{const found=[];for(const m of text.matchAll(new RegExp(pattern,flags.includes("g")?flags:flags+"g"))){found.push({at:m.index,text:m[0],groups:m.slice(1).map(g=>g??"")});if(found.length>=1000||!flags.includes("g"))break}postMessage({found})}catch(e){postMessage({error:e.message})}}`;

export default function RegexTester() {
  const [pattern, setPattern] = useState("(\\w+)@(\\w+)\\.com");
  const [flags, setFlags] = useState("g");
  const [text, setText] = useState("Write to asha@example.com or ben@example.com.");
  const [matches, setMatches] = useState<Match[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!pattern) return;
    const url = URL.createObjectURL(new Blob([WORKER], { type: "text/javascript" }));
    const worker = new Worker(url);
    const limit = setTimeout(() => {
      worker.terminate();
      setMatches([]);
      setError("This pattern takes too long. It may be repeating inside a repeat, such as (a+)+.");
    }, 2000);
    worker.onmessage = ({ data }: MessageEvent<{ found?: Match[]; error?: string }>) => {
      clearTimeout(limit);
      setMatches(data.found ?? []);
      setError(data.error ?? "");
    };
    worker.postMessage({ pattern, flags, text });
    return () => {
      clearTimeout(limit);
      worker.terminate();
      URL.revokeObjectURL(url);
    };
  }, [pattern, flags, text]);

  const shown = pattern ? matches : [];
  const parts: { text: string; hit: boolean }[] = [];
  let from = 0;
  for (const match of shown) {
    parts.push({ text: text.slice(from, match.at), hit: false }, { text: match.text, hit: true });
    from = match.at + match.text.length;
  }
  parts.push({ text: text.slice(from), hit: false });
  return (
    <div className="stack">
      <div className="row">
        <TextField label="Pattern" value={pattern} onChange={setPattern} className="mono" />
        <div style={{ width: "6rem" }}>
          <TextField label="Flags" value={flags} onChange={(value) => setFlags(value.replace(/[^dgimsuvy]/g, ""))} className="mono" />
        </div>
      </div>
      {error && <ErrorNote>{error}</ErrorNote>}
      <Split>
        <AreaField label="Test text" value={text} onChange={setText} mono />
        <div className="stack">
          <strong>
            {shown.length} {shown.length === 1 ? "match" : "matches"}
          </strong>
          <p className="diff mono">{parts.map((part, i) => (part.hit ? <mark key={i}>{part.text}</mark> : <span key={i}>{part.text}</span>))}</p>
          {shown.some((match) => match.groups.length) && (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Match</th>
                    {shown[0].groups.map((_, i) => (
                      <th key={i}>Group {i + 1}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {shown.slice(0, 100).map((match, i) => (
                    <tr key={i}>
                      <td>{match.text}</td>
                      {match.groups.map((group, j) => (
                        <td key={j}>{group}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Split>
    </div>
  );
}
