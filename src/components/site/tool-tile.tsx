import Link from "next/link";
import type { Tool } from "@/tools/types";

export const ToolIcon = ({ tool }: { tool: Tool }) => (
  <span className="tool-icon" data-category={tool.category}>
    <tool.icon aria-hidden />
  </span>
);

export const ToolLink = ({ tool }: { tool: Tool }) => (
  <Link href={`/tools/${tool.slug}`} className="tool-link" prefetch={false}>
    <ToolIcon tool={tool} />
    <span>
      <strong>{tool.name}</strong>
      <small>{tool.summary}</small>
    </span>
  </Link>
);
