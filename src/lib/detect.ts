import type { Accepts } from "@/tools/types";

/** Works out what a file is from its type and name. Most specific kind first. */
export function kindsOfFile(file: { name: string; type: string }): Accepts[] {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const { type } = file;
  if (type === "image/svg+xml" || extension === "svg") return ["svg", "image"];
  if (type.startsWith("image/") || ["heic", "heif"].includes(extension)) return ["image"];
  if (type === "application/pdf" || extension === "pdf") return ["pdf"];
  if (type.startsWith("video/") || ["mkv", "avi", "mov"].includes(extension)) return ["video"];
  if (type.startsWith("audio/")) return ["audio"];
  if (extension === "docx") return ["docx"];
  if (extension === "xlsx") return ["xlsx"];
  if (extension === "csv" || type === "text/csv") return ["csv"];
  if (extension === "zip" || type.includes("zip")) return ["zip"];
  if (extension === "json" || type === "application/json") return ["json", "text"];
  if (type.startsWith("text/")) return ["text"];
  return ["any"];
}

export function kindsOfText(text: string): Accepts[] {
  const value = text.trim();
  if (/^https?:\/\/\S+$/i.test(value)) return ["url"];
  if (/^[[{]/.test(value)) {
    try {
      JSON.parse(value);
      return ["json", "text"];
    } catch {
      // Looks like JSON but is not. Treat it as text.
    }
  }
  return ["text"];
}

/** Long or multi-line input is content to work on, not a search. */
export const looksLikeContent = (text: string) =>
  text.trim().length > 80 || text.trim().includes("\n") || kindsOfText(text)[0] !== "text";
