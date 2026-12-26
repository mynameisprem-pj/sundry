"use client";

import { AreaField, Split, useIncomingText } from "@/components/kit";

const SAMPLE = "<style>\n  body { font-family: sans-serif; padding: 2rem }\n  button { padding: .6rem 1rem }\n</style>\n<h1>Hello</h1>\n<button onclick=\"this.textContent = 'Clicked'\">Click me</button>";

export default function HtmlViewer() {
  const [html, setHtml] = useIncomingText(SAMPLE);
  return (
    <Split>
      <AreaField label="HTML, CSS and JavaScript" value={html} onChange={setHtml} mono rows={22} />
      <div className="stack">
        <strong>Preview</strong>
        {/* Without allow-same-origin the page cannot reach this site's storage. */}
        <iframe title="Preview" sandbox="allow-scripts allow-modals" srcDoc={html} style={{ width: "100%", height: "30rem", border: "1px solid var(--line-strong)", background: "#fff" }} />
      </div>
    </Split>
  );
}
