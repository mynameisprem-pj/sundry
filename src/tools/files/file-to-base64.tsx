"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { flag } from "@/components/kit";
import { readAsDataUrl } from "@/lib/files";

export default createFileTool({
  action: "Turn into Base64",
  options: { url: flag("Include the data URL start", false) },
  async run([file], { url }) {
    if (file.size > 20 * 1024 * 1024) throw new Error("Choose a file under 20 MB. Larger ones make text too long to use.");
    const text = await readAsDataUrl(file);
    return url ? text : text.slice(text.indexOf(",") + 1);
  },
});
