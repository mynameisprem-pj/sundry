"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { num } from "@/components/kit";
import { renamed } from "@/lib/files";

export default createFileTool({
  accept: ".csv,.tsv,text/csv",
  dropLabel: "Choose a CSV file",
  action: "Split CSV",
  options: { rows: num("Rows in each file", 1000, { min: 1, step: 1, hint: "The header is repeated in every file." }) },
  async run([file], { rows }) {
    const size = Math.floor(rows);
    if (!(size >= 1)) throw new Error("Each file needs at least one row.");
    const { default: Papa } = await import("papaparse");
    const [head, ...body] = Papa.parse<string[]>(await file.text(), { skipEmptyLines: true }).data;
    if (!body.length) throw new Error("This file has no rows under its header.");
    if (body.length / size > 500) throw new Error("That would make more than 500 files. Put more rows in each.");
    return Array.from({ length: Math.ceil(body.length / size) }, (_, i) => ({
      name: renamed(file.name, `part-${i + 1}`, "csv"),
      blob: new Blob([Papa.unparse([head, ...body.slice(i * size, (i + 1) * size)])], { type: "text/csv" }),
    }));
  },
});
