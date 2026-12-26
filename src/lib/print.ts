const STYLE =
  "body{font:12pt/1.5 system-ui,sans-serif;margin:0;color:#111}h1,h2,h3{line-height:1.2}table{border-collapse:collapse;width:100%}td,th{border:1px solid #bbb;padding:6px 9px;text-align:left}pre{white-space:pre-wrap;background:#f4f4f4;padding:10px}img{max-width:100%}blockquote{margin-left:0;padding-left:14px;border-left:3px solid #bbb}@page{margin:18mm}";

/** Opens the print window with only this content. The HTML must already be safe. */
export function printHtml(html: string, css = "") {
  const frame = document.createElement("iframe");
  frame.style.cssText = "position:fixed;width:0;height:0;border:0";
  frame.setAttribute("aria-hidden", "true");
  frame.srcdoc = `<!doctype html><meta charset="utf-8"><title>Sundry</title><style>${STYLE}${css}</style>${html}`;
  frame.onload = () => {
    const page = frame.contentWindow;
    if (!page) return;
    page.onafterprint = () => frame.remove();
    page.focus();
    page.print();
  };
  document.body.append(frame);
}

export const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
