"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { pick } from "@/components/kit";
import { readAsDataUrl } from "@/lib/files";

export default createFileTool({
  accept: "image/*",
  action: "Turn into Base64",
  options: { shape: pick("Give me", "url", { url: "Data URL", css: "CSS", html: "HTML", raw: "Base64 only" }) },
  async run([file], { shape }) {
    const url = await readAsDataUrl(file);
    if (shape === "css") return `background-image: url("${url}");`;
    if (shape === "html") return `<img src="${url}" alt="">`;
    return shape === "raw" ? url.slice(url.indexOf(",") + 1) : url;
  },
});
