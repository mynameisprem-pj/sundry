"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { useNow } from "./hooks";

/** A countdown measured against the clock, so it stays right in a sleeping tab. */
export function useCountdown(length: number, onDone: () => void) {
  const [left, setLeft] = useState(length);
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const now = useNow(200, endsAt !== null);
  const remaining = endsAt === null ? left : Math.max(0, endsAt - now);
  const finish = useEffectEvent(onDone);

  useEffect(() => {
    if (endsAt === null) return;
    const timer = setTimeout(() => {
      setEndsAt(null);
      setLeft(0);
      finish();
    }, Math.max(0, endsAt - Date.now()));
    return () => clearTimeout(timer);
  }, [endsAt]);

  return {
    remaining,
    running: endsAt !== null,
    start: (from = remaining || length) => setEndsAt(Date.now() + from),
    pause: () => {
      setLeft(remaining);
      setEndsAt(null);
    },
    reset: (to = length) => {
      setEndsAt(null);
      setLeft(to);
    },
  };
}
