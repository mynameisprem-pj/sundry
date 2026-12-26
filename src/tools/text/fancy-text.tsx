"use client";

import { AreaField, CopyButton, useIncomingText } from "@/components/kit";
import { fancyStyles } from "@/lib/fancy";

export default function FancyText() {
  const [text, setText] = useIncomingText("Make it stand out");
  return (
    <div className="stack narrow">
      <AreaField label="Your text" value={text} onChange={setText} rows={3} />
      <ul className="file-list">
        {Object.entries(fancyStyles).map(([name, change]) => (
          <li key={name} style={{ padding: "0.6rem 0" }}>
            <span style={{ flex: 1, fontSize: "1.2rem", overflowWrap: "anywhere" }}>
              {change(text)}
              <small className="muted" style={{ display: "block", fontSize: "0.85rem" }}>
                {name}
              </small>
            </span>
            <CopyButton text={change(text)} />
          </li>
        ))}
      </ul>
      <p className="muted">Screen readers struggle with these letters, so use them sparingly.</p>
    </div>
  );
}
