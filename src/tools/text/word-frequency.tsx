"use client";

import { useState } from "react";
import { AreaField, CheckField, SaveTextButton, Split, useIncomingText } from "@/components/kit";

const COMMON = new Set("the a an and or but of to in on at for with is are was were be been it this that as by from i you he she we they his her its our their not have has had do does did will would can could so if then than".split(" "));

export default function WordFrequency() {
  const [text, setText] = useIncomingText();
  const [skip, setSkip] = useState(true);
  const counts = new Map<string, number>();
  let total = 0;
  for (const word of text.toLowerCase().match(/[\p{L}\p{N}\p{M}]+(?:['’-][\p{L}\p{N}\p{M}]+)*/gu) ?? []) {
    total++;
    if (!skip || !COMMON.has(word)) counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  const rows = [...counts].sort((a, b) => b[1] - a[1]);
  return (
    <Split>
      <div className="stack">
        <AreaField label="Your text" value={text} onChange={setText} rows={16} placeholder="Type or paste here" />
        <CheckField label="Skip common words such as “the” and “and”" value={skip} onChange={setSkip} />
      </div>
      {rows.length > 0 && (
        <div className="stack">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Word</th>
                  <th>Times</th>
                  <th>Share</th>
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, 200).map(([word, count]) => (
                  <tr key={word}>
                    <td>{word}</td>
                    <td>{count}</td>
                    <td>{((count / total) * 100).toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <SaveTextButton text={`word,count\n${rows.map((row) => row.join(",")).join("\n")}`} name="words.csv" type="text/csv" />
        </div>
      )}
    </Split>
  );
}
