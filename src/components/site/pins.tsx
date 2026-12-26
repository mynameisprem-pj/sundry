"use client";

import { Pin } from "lucide-react";
import Link from "next/link";
import { useStored } from "@/lib/storage";
import { getTool } from "@/tools/registry";
import type { Tool } from "@/tools/types";
import { ToolIcon } from "./tool-tile";

const NONE: string[] = [];
export const usePins = () => useStored("pins", NONE);
export const useRecent = () => useStored("recent", NONE);

export function PinButton({ slug }: { slug: string }) {
  const [pins, setPins] = usePins();
  const pinned = pins.includes(slug);
  return (
    <button
      type="button"
      className="button plain pin"
      aria-pressed={pinned}
      onClick={() => setPins((list) => (pinned ? list.filter((item) => item !== slug) : [...list, slug]))}
    >
      <Pin aria-hidden />
      {pinned ? "Pinned" : "Pin"}
    </button>
  );
}

/** Pinned tools first, then recent ones. Shows nothing on a first visit. */
export function YourTools() {
  const [pins] = usePins();
  const [recent] = useRecent();
  const list = [...new Set([...pins, ...recent])].map(getTool).filter((tool): tool is Tool => !!tool).slice(0, 8);
  if (!list.length) return null;
  return (
    <section className="your-tools" aria-label="Your tools">
      <h2>Your tools</h2>
      <ul>
        {list.map((tool) => (
          <li key={tool.slug}>
            <Link href={`/tools/${tool.slug}`}>
              <ToolIcon tool={tool} />
              {tool.name}
              {pins.includes(tool.slug) && <Pin aria-label="Pinned" className="pinned-mark" />}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
