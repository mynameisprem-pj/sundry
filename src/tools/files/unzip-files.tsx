"use client";

import { createFileTool } from "@/components/factories/file-tool";

export default createFileTool({
  accept: ".zip,application/zip,application/x-zip-compressed",
  dropLabel: "Choose a ZIP",
  action: "Open ZIP",
  async run([file], _, report) {
    const { default: JSZip } = await import("jszip");
    const zip = await JSZip.loadAsync(file).catch(() => {
      throw new Error("This ZIP could not be opened. It may be damaged or locked with a password.");
    });
    const entries = Object.values(zip.files).filter((entry) => !entry.dir && !entry.name.startsWith("__MACOSX/"));
    if (!entries.length) throw new Error("This ZIP is empty.");
    const outputs = [];
    for (const entry of entries) {
      report("Unpacking", outputs.length / entries.length);
      outputs.push({ name: entry.name, blob: await entry.async("blob") });
    }
    return outputs;
  },
});
