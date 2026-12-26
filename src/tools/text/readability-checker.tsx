"use client";

import { AreaField, Note, Results, Split, useIncomingText } from "@/components/kit";
import { countSyllables, textStats } from "@/lib/text";

const levels: [number, string][] = [
  [80, "Easy for almost everyone"],
  [60, "Plain English"],
  [50, "Fairly hard"],
  [30, "Hard, college level"],
  [-Infinity, "Very hard, for specialists"],
];

export default function ReadabilityChecker() {
  const [text, setText] = useIncomingText();
  const words = text.match(/[A-Za-z]+(?:['’][A-Za-z]+)?/g) ?? [];
  const sentences = Math.max(1, textStats(text).sentences);
  const syllables = words.reduce((sum, word) => sum + countSyllables(word), 0);
  const perSentence = words.length / sentences;
  const perWord = syllables / Math.max(1, words.length);
  const ease = Math.round(206.835 - 1.015 * perSentence - 84.6 * perWord);
  const grade = Math.max(0, 0.39 * perSentence + 11.8 * perWord - 15.59);
  const longSentences = (text.match(/[^.!?]+[.!?]*/g) ?? []).filter((part) => part.trim().split(/\s+/).length > 25);
  return (
    <Split>
      <AreaField label="Your text, in English" value={text} onChange={setText} rows={16} spellCheck placeholder="Paste a few sentences" />
      {words.length < 5 ? (
        <Note>Add at least a sentence or two to get a score.</Note>
      ) : (
        <div className="stack">
          <Results
            rows={[
              [levels.find(([least]) => ease >= least)![1], `${Math.min(100, Math.max(0, ease))} / 100`, "main"],
              ["US school grade", grade.toFixed(1)],
              ["Words per sentence", perSentence.toFixed(1)],
              ["Syllables per word", perWord.toFixed(2)],
              ["Sentences over 25 words", longSentences.length],
            ]}
          />
          {longSentences[0] && <Note>Try splitting this one: “{longSentences[0].trim().slice(0, 160)}…”</Note>}
        </div>
      )}
    </Split>
  );
}
