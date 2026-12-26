const EDITOR = /^(inkscape|sodipodi|sketch|figma|adobe|i|x|graph|dc|cc|rdf)$/;
const NUMERIC = new Set(["d", "points", "transform", "x", "y", "x1", "x2", "y1", "y2", "cx", "cy", "r", "rx", "ry", "width", "height", "stroke-width", "viewBox"]);

/** Removes comments, editor data and needless decimals from an SVG. */
export function shrinkSvg(source: string, decimals: number): string {
  const doc = new DOMParser().parseFromString(source.trim(), "image/svg+xml");
  if (doc.querySelector("parsererror") || doc.documentElement.localName !== "svg") throw new Error("This is not valid SVG code.");
  const clean = (node: Element) => {
    for (const child of [...node.childNodes]) {
      const element = child.nodeType === Node.ELEMENT_NODE ? (child as Element) : null;
      const inText = ["text", "tspan", "style", "title", "desc"].includes(node.localName);
      if (child.nodeType === Node.COMMENT_NODE || (child.nodeType === Node.TEXT_NODE && !inText && !child.textContent?.trim())) child.remove();
      else if (element && (element.localName === "metadata" || EDITOR.test(element.prefix ?? ""))) element.remove();
      else if (element) clean(element);
    }
    for (const { name, value } of [...node.attributes]) {
      const [prefix, local] = name.split(":");
      if (local && (EDITOR.test(prefix) || (prefix === "xmlns" && EDITOR.test(local)))) node.removeAttribute(name);
      else if (NUMERIC.has(name)) {
        // Pad first so that rounding never joins two numbers that relied on a second dot.
        const spaced = value.replace(/(\d*\.\d+)(?=\.)/g, "$1 ");
        node.setAttribute(name, spaced.replace(/-?\d*\.\d+(e[-+]?\d+)?/gi, (n) => String(Number(Number(n).toFixed(decimals)))).replace(/\s+/g, " ").trim());
      }
    }
  };
  clean(doc.documentElement);
  return new XMLSerializer().serializeToString(doc.documentElement);
}
