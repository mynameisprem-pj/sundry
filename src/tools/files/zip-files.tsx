"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { str } from "@/components/kit";
import { zipOutputs } from "@/lib/files";

export default createFileTool({
  multiple: true,
  dropLabel: "Choose files",
  action: "Make ZIP",
  options: { name: str("ZIP name", "files") },
  async run(files, { name }) {
    return [{ name: `${name.trim().replace(/\.zip$/i, "") || "files"}.zip`, blob: await zipOutputs(files.map((file) => ({ name: file.name, blob: file }))) }];
  },
});
