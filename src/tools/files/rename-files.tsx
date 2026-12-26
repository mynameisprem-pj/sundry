"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { num, pick, str } from "@/components/kit";
import { baseName } from "@/lib/files";

export default createFileTool({
  multiple: true,
  ordered: true,
  dropLabel: "Choose files",
  action: "Rename files",
  options: {
    mode: pick("How", "number", { number: "New name and number", replace: "Replace words", add: "Add before or after" }),
    name: str("New name", "holiday", { when: (v) => v.mode === "number" }),
    start: num("Start at", 1, { step: 1, when: (v) => v.mode === "number" }),
    find: str("Find", "IMG_", { when: (v) => v.mode === "replace" }),
    replace: str("Replace with", "", { when: (v) => v.mode === "replace" }),
    before: str("Add before", "", { when: (v) => v.mode === "add" }),
    after: str("Add after", "", { when: (v) => v.mode === "add" }),
  },
  note: "Your originals stay as they are. You get renamed copies.",
  async run(files, v) {
    const width = String(files.length + (v.start || 0)).length;
    return files.map((file, i) => {
      const stem = baseName(file.name);
      const extension = file.name.slice(stem.length);
      const next =
        v.mode === "number" ? `${v.name}-${String((Math.floor(v.start) || 0) + i).padStart(width, "0")}` : v.mode === "replace" ? (v.find ? stem.replaceAll(v.find, v.replace) : stem) : `${v.before}${stem}${v.after}`;
      return { name: `${next || stem}${extension}`, blob: file };
    });
  },
});
