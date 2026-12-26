"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Actions, AreaField, Button, CopyButton, SaveTextButton, SelectField, useIncomingText } from "@/components/kit";
import { useStored } from "@/lib/storage";
import { textStats } from "@/lib/text";
import { plural } from "@/lib/format";

interface Note {
  id: number;
  text: string;
}
const START: Note[] = [{ id: 1, text: "" }];
const titleOf = (note: Note) => note.text.trim().split("\n")[0].slice(0, 40) || "Empty note";

export default function Notepad() {
  const [notes, setNotes] = useStored("notes", START);
  const [incoming, setIncoming] = useIncomingText();
  const [open, setOpen] = useState(notes[0]?.id ?? 1);
  const note = notes.find((item) => item.id === open) ?? notes[0] ?? START[0];
  const write = (text: string) => setNotes(notes.map((item) => (item.id === note.id ? { ...item, text } : item)));
  function add(text = "") {
    const id = Math.max(0, ...notes.map((item) => item.id)) + 1;
    setNotes([{ id, text }, ...notes]);
    setOpen(id);
  }
  return (
    <div className="stack narrow">
      {incoming && (
        <Button
          variant="primary"
          onClick={() => {
            add(incoming);
            setIncoming("");
          }}
        >
          Save what you pasted as a new note
        </Button>
      )}
      {notes.length > 1 && <SelectField label="Open note" value={String(note.id)} onChange={(id) => setOpen(Number(id))} choices={Object.fromEntries(notes.map((item) => [`${item.id}`, titleOf(item)]))} />}
      <AreaField label="Note" value={note.text} onChange={write} rows={18} spellCheck placeholder="Start writing. It saves as you type." />
      <p className="muted">Saved in this browser. {plural(textStats(note.text).words, "word")}.</p>
      <Actions>
        <Button variant="primary" onClick={() => add()}>
          <Plus aria-hidden />
          New note
        </Button>
        <CopyButton text={note.text} />
        <SaveTextButton text={note.text} name="note.txt" />
        <Button
          disabled={notes.length === 1 && !note.text}
          onClick={() => {
            if (note.text && !confirm("Delete this note?")) return;
            const left = notes.filter((item) => item.id !== note.id);
            setNotes(left.length ? left : START);
          }}
        >
          <Trash2 aria-hidden />
          Delete
        </Button>
      </Actions>
    </div>
  );
}
