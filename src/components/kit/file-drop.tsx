"use client";

import { ArrowDown, ArrowUp, FilePlus2, X } from "lucide-react";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { formatBytes } from "@/lib/format";
import { clearHandoff, peekFiles } from "@/lib/handoff";

interface Props {
  /** An input accept string, such as "image/*,.heic". */
  accept?: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  label?: string;
  compact?: boolean;
}

export function matchesAccept(file: { name: string; type: string }, accept?: string) {
  if (!accept) return true;
  return accept.split(",").some((rule) => {
    const pattern = rule.trim().toLowerCase();
    if (pattern.startsWith(".")) return file.name.toLowerCase().endsWith(pattern);
    if (pattern.endsWith("/*")) return file.type.startsWith(pattern.slice(0, -1));
    return file.type === pattern;
  });
}

export function FileDrop({ accept, multiple, onFiles, label, compact }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [error, setError] = useState("");

  function receive(list: File[]) {
    const good = list.filter((file) => matchesAccept(file, accept));
    if (!list.length) return;
    if (!good.length) {
      setError(`${list[0].name} is not a type this tool can open.`);
      return;
    }
    setError("");
    onFiles(multiple ? good : good.slice(0, 1));
  }

  const onPaste = useEffectEvent((event: ClipboardEvent) => {
    const pasted = [...(event.clipboardData?.files ?? [])];
    if (!pasted.length) return;
    event.preventDefault();
    receive(pasted);
  });
  const takeHandoff = useEffectEvent(() => {
    const waiting = peekFiles();
    if (waiting.length) {
      receive(waiting);
      clearHandoff();
    }
  });

  useEffect(() => {
    // Files handed over from the search box are read once, after the tool has opened.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    takeHandoff();
    const listener = (event: ClipboardEvent) => onPaste(event);
    window.addEventListener("paste", listener);
    return () => window.removeEventListener("paste", listener);
  }, []);

  const noun = multiple ? "files" : "a file";
  return (
    <div>
      <button
        type="button"
        className={`drop ${over ? "over" : ""} ${compact ? "compact" : ""}`}
        onClick={() => input.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setOver(false);
          receive([...event.dataTransfer.files]);
        }}
      >
        <FilePlus2 aria-hidden />
        <strong>{label ?? `Choose ${noun}`}</strong>
        {!compact && <span>or drop {multiple ? "them" : "it"} here, or paste</span>}
      </button>
      <input
        ref={input}
        type="file"
        hidden
        accept={accept}
        multiple={multiple}
        onChange={(event) => {
          receive([...(event.target.files ?? [])]);
          event.target.value = "";
        }}
      />
      {error && (
        <p className="error-note" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

interface ListProps {
  files: File[];
  onChange: (files: File[]) => void;
  /** Show arrows to change the order. */
  ordered?: boolean;
}

export function FileList({ files, onChange, ordered }: ListProps) {
  const move = (from: number, to: number) => {
    const next = [...files];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
  };
  return (
    <ol className="file-list">
      {files.map((file, index) => (
        <li key={`${file.name}-${file.lastModified}-${index}`}>
          <span className="file-name">{file.name}</span>
          <span className="muted">{formatBytes(file.size)}</span>
          {ordered && files.length > 1 && (
            <>
              <button type="button" className="icon-button" disabled={index === 0} onClick={() => move(index, index - 1)} aria-label={`Move ${file.name} up`}>
                <ArrowUp aria-hidden />
              </button>
              <button type="button" className="icon-button" disabled={index === files.length - 1} onClick={() => move(index, index + 1)} aria-label={`Move ${file.name} down`}>
                <ArrowDown aria-hidden />
              </button>
            </>
          )}
          <button type="button" className="icon-button" onClick={() => onChange(files.filter((_, i) => i !== index))} aria-label={`Remove ${file.name}`}>
            <X aria-hidden />
          </button>
        </li>
      ))}
    </ol>
  );
}
