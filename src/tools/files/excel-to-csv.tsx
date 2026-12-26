"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { pick } from "@/components/kit";
import { renamed } from "@/lib/files";
import { readWorkbook, SHEET_ACCEPT } from "@/lib/sheet";

export default createFileTool({
  accept: SHEET_ACCEPT,
  dropLabel: "Choose an Excel file",
  action: "Convert",
  options: { format: pick("Convert to", "csv", { csv: "CSV", json: "JSON" }) },
  async run([file], { format }) {
    const { default: Papa } = await import("papaparse");
    const sheets = await readWorkbook(file);
    return sheets.map(({ name, rows }) => {
      const [head = [], ...body] = rows;
      const text = format === "csv" ? `\ufeff${Papa.unparse(rows)}` : JSON.stringify(body.map((row) => Object.fromEntries(head.map((key, i) => [key || `column${i + 1}`, row[i] ?? ""]))), null, 2);
      return { name: renamed(file.name, sheets.length > 1 ? name.replace(/[^\w-]+/g, "-") : "", format), blob: new Blob([text], { type: format === "csv" ? "text/csv" : "application/json" }) };
    });
  },
});
