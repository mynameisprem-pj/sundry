import { makeCanvas, toBlob } from "./image";

/** Draws one line of text as a transparent PNG. */
export async function textPicture(text: string, color: string, font = "700 120px system-ui, sans-serif"): Promise<ArrayBuffer> {
  const ruler = makeCanvas(1, 1).context;
  ruler.font = font;
  const { canvas, context } = makeCanvas(Math.min(6000, ruler.measureText(text).width + 20), 160);
  context.font = font;
  context.fillStyle = color;
  context.textBaseline = "middle";
  context.fillText(text, 10, 82, canvas.width - 20);
  return (await toBlob(canvas)).arrayBuffer();
}
