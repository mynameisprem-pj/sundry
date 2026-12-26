"use client";

import { Printer } from "lucide-react";
import { useEffect, useRef } from "react";
import { Actions, AreaField, Button, CopyButton, SaveTextButton, Split, useIncomingText, useJob } from "@/components/kit";
import { renderMarkdown } from "@/lib/markdown";
import { printHtml } from "@/lib/print";

const SAMPLE = "# Weekend plan\n\nThings to **pack**:\n\n- [x] Tent\n- [ ] Torch\n- [ ] Snacks\n\n| Day | Plan |\n| --- | --- |\n| Sat | Hike |\n| Sun | Rest |\n\n> Leave early to miss the traffic.";

export default function MarkdownEditor() {
  const [text, setText] = useIncomingText(SAMPLE);
  const view = useRef<HTMLDivElement>(null);
  const { data } = useJob(() => renderMarkdown(text), [text], 60);
  const html = data ?? "";
  useEffect(() => {
    if (view.current) view.current.innerHTML = html;
  }, [html]);
  return (
    <div className="stack">
      <Actions>
        <CopyButton text={html} label="Copy HTML" />
        <SaveTextButton text={text} name="document.md" type="text/markdown" />
        <Button onClick={() => printHtml(html)}>
          <Printer aria-hidden />
          Print or save as PDF
        </Button>
      </Actions>
      <Split>
        <AreaField label="Markdown" value={text} onChange={setText} rows={22} mono />
        <div className="stack">
          <strong>Preview</strong>
          <div ref={view} className="prose" />
        </div>
      </Split>
    </div>
  );
}
