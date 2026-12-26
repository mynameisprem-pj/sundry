/** Markdown to HTML with anything that could run a script removed. */
export async function renderMarkdown(text: string): Promise<string> {
  const [{ marked }, { default: DOMPurify }] = await Promise.all([import("marked"), import("dompurify")]);
  return DOMPurify.sanitize(await marked.parse(text, { gfm: true, breaks: true }));
}
