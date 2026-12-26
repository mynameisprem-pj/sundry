/** Breaks text into lines that fit a width. Keeps the line breaks already there. */
export function wrapText(context: Pick<CanvasRenderingContext2D, "measureText">, text: string, maxWidth: number): string[] {
  return text.split("\n").flatMap((paragraph) => {
    const lines: string[] = [];
    let line = "";
    for (const word of paragraph.split(/\s+/)) {
      const next = line ? `${line} ${word}` : word;
      if (line && context.measureText(next).width > maxWidth) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    return [...lines, line];
  });
}
