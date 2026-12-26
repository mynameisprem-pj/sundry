export const SHEET_ACCEPT = ".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

const cell = (value: unknown) => (value === null || value === undefined ? "" : value instanceof Date ? value.toISOString().replace(/T00:00:00.000Z$/, "") : String(value));

/** Reads every sheet of an Excel workbook as plain text cells. */
export async function readWorkbook(file: File): Promise<{ name: string; rows: string[][] }[]> {
  const { default: readExcel } = await import("read-excel-file/browser");
  try {
    const sheets = await readExcel(file);
    return sheets.map(({ sheet, data }) => ({ name: sheet, rows: data.map((row) => row.map(cell)) }));
  } catch {
    throw new Error("This spreadsheet could not be opened. Only .xlsx files work, not the older .xls.");
  }
}
