"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { clearHandoff, peekText } from "@/lib/handoff";
import { messageOf } from "./feedback";

/** A temporary URL for a blob, released when the blob changes or the tool closes. */
export function useObjectUrl(blob: Blob | null | undefined): string {
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!blob) return;
    const next = URL.createObjectURL(blob);
    // An object URL is an outside resource, so it has to be made and released in the effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUrl(next);
    return () => {
      URL.revokeObjectURL(next);
      setUrl("");
    };
  }, [blob]);
  return blob ? url : "";
}

/** Text state that starts with whatever was pasted into the search box. */
export function useIncomingText(initial = "") {
  const [text, setText] = useState(() => peekText() || initial);
  useEffect(() => {
    if (peekText()) clearHandoff();
  }, []);
  return [text, setText] as const;
}

/**
 * Runs an async job whenever its inputs change and keeps only the latest answer.
 * Return null from the job when there is nothing to do yet.
 */
export function useJob<T>(job: () => T | Promise<T>, inputs: readonly unknown[], delay = 0) {
  const [state, setState] = useState<{ data: T | null; error: string; busy: boolean }>({ data: null, error: "", busy: false });
  const run = useEffectEvent(job);
  useEffect(() => {
    let live = true;
    const timer = setTimeout(async () => {
      setState((current) => ({ ...current, busy: true }));
      try {
        const data = await run();
        if (live) setState({ data, error: "", busy: false });
      } catch (error) {
        if (live) setState({ data: null, error: messageOf(error), busy: false });
      }
    }, delay);
    return () => {
      live = false;
      clearTimeout(timer);
    };
    // The caller owns the dependency list, as with useEffect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, inputs);
  return state;
}

/** The current time, refreshed on an interval while running. */
export function useNow(interval: number, running = true) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setNow(Date.now()), interval);
    return () => clearInterval(timer);
  }, [interval, running]);
  return now;
}
