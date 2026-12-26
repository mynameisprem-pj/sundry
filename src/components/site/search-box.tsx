"use client";

import { ArrowRight, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { kindsOfFile, kindsOfText, looksLikeContent } from "@/lib/detect";
import { handOff } from "@/lib/handoff";
import { instantAnswer } from "@/lib/instant";
import { searchTools } from "@/lib/search";
import { tools } from "@/tools/registry";
import type { Accepts, Tool } from "@/tools/types";
import { ToolIcon } from "./tool-tile";

const toolsFor = (kinds: Accepts[]) => {
  const exact = kinds.flatMap((kind) => tools.filter((tool) => tool.accepts?.includes(kind)));
  const general = tools.filter((tool) => tool.accepts?.includes("any"));
  return [...new Set([...exact, ...general])];
};

/**
 * One box for everything: type a need, paste text or a link, drop or paste a file.
 * Whatever was added travels to the tool the person picks.
 */
export function SearchBox({ variant }: { variant: "hero" | "bar" }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const listId = useId();
  const [query, setQuery] = useState("");
  const [content, setContent] = useState<{ files?: File[]; text?: string } | null>(null);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);

  const text = content?.text ?? query;
  const isContent = !!content || looksLikeContent(query);
  const instant = isContent ? null : instantAnswer(query);
  let matches: Tool[] = [];
  if (content?.files) {
    const kinds = toolsFor(kindsOfFile(content.files[0]));
    matches = query ? searchTools(kinds, query, 40) : kinds;
  } else if (isContent) matches = toolsFor(kindsOfText(text));
  else if (query.trim()) matches = searchTools(tools, query, 9);
  const showing = open && (isContent || query.trim() !== "");
  const current = Math.min(active, matches.length - 1);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const typing = (event.target as HTMLElement).closest?.("input, textarea, select, [contenteditable]");
      if ((event.key === "k" && (event.metaKey || event.ctrlKey)) || (event.key === "/" && !typing)) {
        event.preventDefault();
        input.current?.focus();
        input.current?.select();
      }
    };
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, []);

  useEffect(() => {
    if (variant !== "hero") return;
    const receive = (data: DataTransfer | null) => {
      const files = [...(data?.files ?? [])];
      if (files.length) {
        setContent({ files });
        setQuery("");
        setActive(0);
        setOpen(true);
        input.current?.focus();
      }
      return files.length > 0;
    };
    const onPaste = (event: ClipboardEvent) => {
      if (receive(event.clipboardData)) event.preventDefault();
      else if (event.target !== input.current) {
        const pasted = event.clipboardData?.getData("text") ?? "";
        if (pasted) {
          add(pasted);
          event.preventDefault();
        }
      }
    };
    const onDrag = (event: DragEvent) => event.preventDefault();
    const onDrop = (event: DragEvent) => {
      event.preventDefault();
      receive(event.dataTransfer);
    };
    window.addEventListener("paste", onPaste);
    window.addEventListener("dragover", onDrag);
    window.addEventListener("drop", onDrop);
    return () => {
      window.removeEventListener("paste", onPaste);
      window.removeEventListener("dragover", onDrag);
      window.removeEventListener("drop", onDrop);
    };
  }, [variant]);

  function add(pasted: string) {
    if (looksLikeContent(pasted)) {
      setContent({ text: pasted });
      setQuery("");
    } else setQuery(pasted.trim());
    setActive(0);
    setOpen(true);
    input.current?.focus();
  }

  function choose(tool: Tool) {
    handOff(content ?? (isContent ? { text: query } : {}));
    clear();
    setOpen(false);
    input.current?.blur();
    router.push(`/tools/${tool.slug}`);
  }

  function clear() {
    setQuery("");
    setContent(null);
    setActive(0);
  }

  const label = content?.files
    ? content.files.length === 1
      ? content.files[0].name
      : `${content.files.length} files`
    : content?.text?.trim().slice(0, 40);

  return (
    <div className={`search ${variant}`} ref={root}>
      <div className="search-field">
        <Search aria-hidden />
        {label && <span className="search-content">{label}</span>}
        <input
          ref={input}
          role="combobox"
          aria-expanded={showing}
          aria-controls={listId}
          aria-activedescendant={showing && matches[current] ? `${listId}-${current}` : undefined}
          aria-label="Search tools"
          autoComplete="off"
          spellCheck={false}
          autoFocus={variant === "hero"}
          placeholder={content ? "Narrow it down" : variant === "hero" ? "crop a photo, merge pdf, 5 kg to lb…" : "Search tools"}
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
            setOpen(true);
          }}
          onPaste={(event) => {
            const pasted = event.clipboardData.getData("text");
            if (pasted && looksLikeContent(pasted)) {
              event.preventDefault();
              add(pasted);
            }
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              const step = event.key === "ArrowDown" ? 1 : -1;
              const next = (current + step + matches.length) % Math.max(1, matches.length);
              setActive(next);
              document.getElementById(`${listId}-${next}`)?.scrollIntoView({ block: "nearest" });
            } else if (event.key === "Enter" && matches[current]) choose(matches[current]);
            else if (event.key === "Backspace" && !query && content) setContent(null);
            else if (event.key === "Escape") {
              if (query || content) clear();
              else input.current?.blur();
            }
          }}
        />
        {(query || content) && (
          <button
            type="button"
            className="icon-button"
            aria-label="Clear search"
            onClick={() => {
              clear();
              input.current?.focus();
            }}
          >
            <X aria-hidden />
          </button>
        )}
      </div>
      {showing && (
        <div className="search-panel">
          {instant && (
            <p className="instant">
              <span>{instant.question} =</span> <strong>{instant.answer}</strong>
            </p>
          )}
          {isContent && <p className="search-hint">What do you want to do with it?</p>}
          <ul id={listId} role="listbox" aria-label="Matching tools">
            {matches.map((tool, index) => (
              <li
                key={tool.slug}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === current}
                onPointerMove={() => setActive(index)}
                onClick={() => choose(tool)}
              >
                <ToolIcon tool={tool} />
                <span>
                  <strong>{tool.name}</strong>
                  <small>{tool.summary}</small>
                </span>
                <ArrowRight aria-hidden />
              </li>
            ))}
          </ul>
          {!matches.length && !instant && (
            <p className="search-hint">Nothing matches that. Try a simpler word, such as “photo”, “pdf” or “loan”.</p>
          )}
        </div>
      )}
    </div>
  );
}
