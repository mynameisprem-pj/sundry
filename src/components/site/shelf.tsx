import Link from "next/link";
import { getTool } from "@/tools/registry";
import type { Tool } from "@/tools/types";

/** What stands on the shop shelf, and the shape of the packet it comes in. */
const stock: [slug: string, shape: string][] = [
  ["crop-image", "box"],
  ["merge-pdf", "tall"],
  ["video-downloader", "jar"],
  ["remove-background", "tin"],
  ["qr-code-generator", "box"],
  ["compress-image", "jar"],
  ["emi-calculator", "tall"],
  ["trim-audio", "tin"],
  ["password-generator", "jar"],
  ["json-formatter", "box"],
];

export function Shelf() {
  const items = stock.map(([slug, shape]) => ({ tool: getTool(slug), shape })).filter((item): item is { tool: Tool; shape: string } => !!item.tool);
  return (
    <ul className="shelf" aria-label="Popular tools">
      {items.map(({ tool, shape }) => (
        <li key={tool.slug}>
          <Link href={`/tools/${tool.slug}`} className={`packet ${shape}`} data-category={tool.category}>
            <tool.icon aria-hidden />
            <span>{tool.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
