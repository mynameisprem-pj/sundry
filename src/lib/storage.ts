"use client";

import { useCallback, useSyncExternalStore } from "react";

const PREFIX = "sundry:";
const EVENT = "sundry-storage";
const cache = new Map<string, { raw: string | null; value: unknown }>();

function read<T>(key: string, fallback: T): T {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(PREFIX + key);
  } catch {
    // Storage can be blocked in private windows. The tool still works, it just forgets.
  }
  const cached = cache.get(key);
  if (cached && (cached.raw === raw || raw === null)) return cached.value as T;
  let value: unknown = fallback;
  try {
    if (raw !== null) value = JSON.parse(raw);
  } catch {
    // Ignore a value another version left behind.
  }
  cache.set(key, { raw, value });
  return value as T;
}

/** State kept in this browser and shared between open tabs. Pass a stable fallback. */
export function useStored<T>(key: string, fallback: T) {
  const subscribe = useCallback((notify: () => void) => {
    const onStorage = (event: StorageEvent) => {
      if (event.key?.startsWith(PREFIX)) cache.delete(event.key.slice(PREFIX.length));
      notify();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener(EVENT, notify);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(EVENT, notify);
    };
  }, []);
  const value = useSyncExternalStore(subscribe, () => read(key, fallback), () => fallback);

  const set = useCallback(
    (next: T | ((current: T) => T)) => {
      const value = typeof next === "function" ? (next as (current: T) => T)(read(key, fallback)) : next;
      const raw = JSON.stringify(value);
      cache.set(key, { raw, value });
      try {
        localStorage.setItem(PREFIX + key, raw);
      } catch {
        // Kept in memory for this visit.
      }
      window.dispatchEvent(new Event(EVENT));
    },
    [key, fallback],
  );
  return [value, set] as const;
}
