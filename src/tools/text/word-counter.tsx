"use client";

import { AreaField, Button, Results, Split, useIncomingText } from "@/components/kit";
import { textStats } from "@/lib/text";

const minutes = (value: number) => (value < 1 ? "Under a minute" : `${Math.round(value)} min`);

export default function WordCounter() {
  const [text, setText] = useIncomingText();
  const stats = textStats(text);
  return (
    <Split>
      <div className="stack">
        <AreaField label="Your text" value={text} onChange={setText} rows={16} placeholder="Type or paste here" spellCheck />
        {text && (
          <Button variant="quiet" onClick={() => setText("")}>
            Clear
          </Button>
        )}
      </div>
      <Results
        rows={[
          ["Words", stats.words.toLocaleString("en-US"), "main"],
          ["Characters", stats.characters.toLocaleString("en-US")],
          ["Characters without spaces", stats.letters.toLocaleString("en-US")],
          ["Sentences", stats.sentences],
          ["Paragraphs", stats.paragraphs],
          ["Lines", stats.lines],
          ["Reading time", minutes(stats.words / 230)],
          ["Speaking time", minutes(stats.words / 140)],
        ]}
      />
    </Split>
  );
}
