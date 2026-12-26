import type { LucideIcon } from "lucide-react";
import type { ComponentType } from "react";

export type CategoryId =
  | "image"
  | "pdf"
  | "video"
  | "audio"
  | "text"
  | "files"
  | "calculate"
  | "convert"
  | "everyday"
  | "privacy"
  | "developer";

/** What a tool can open directly. Used to suggest tools for a dropped file or pasted text. */
export type Accepts =
  | "image"
  | "svg"
  | "pdf"
  | "video"
  | "audio"
  | "docx"
  | "xlsx"
  | "csv"
  | "zip"
  | "json"
  | "url"
  | "text"
  | "any";

export interface Category {
  id: CategoryId;
  name: string;
  blurb: string;
  icon: LucideIcon;
}

export interface Tool {
  slug: string;
  name: string;
  summary: string;
  category: CategoryId;
  icon: LucideIcon;
  /** Extra words people might search for, space separated. */
  keywords: string;
  accepts?: Accepts[];
  /** Set when the tool contacts a server. Says which one and what it sends. */
  network?: string;
  load: () => Promise<{ default: ComponentType }>;
}

export type ToolEntry = Omit<Tool, "category">;
