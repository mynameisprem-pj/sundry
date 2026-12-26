"use client";

import { useState } from "react";
import { area, AreaField, CopyButton, defaultsOf, OptionsForm, Split, str } from "@/components/kit";
import { escapeHtml } from "@/lib/print";

const options = {
  title: str("Page title", "Fresh bread, baked daily"),
  description: area("Description", "A small bakery in Pune. Order by 6 pm for next-day delivery."),
  url: str("Page address", "https://example.com/"),
  image: str("Sharing picture", "https://example.com/share.jpg", { hint: "1200 × 630 pixels works everywhere." }),
  site: str("Site name", "Example Bakery"),
};

export default function MetaTagGenerator() {
  const [v, setValues] = useState(() => defaultsOf(options));
  const tag = (kind: "name" | "property", key: string, value: string) => value && `<meta ${kind}="${key}" content="${escapeHtml(value.trim())}">`;
  const html = [
    `<title>${escapeHtml(v.title)}</title>`,
    tag("name", "description", v.description),
    v.url && `<link rel="canonical" href="${escapeHtml(v.url)}">`,
    tag("property", "og:type", "website"),
    tag("property", "og:title", v.title),
    tag("property", "og:description", v.description),
    tag("property", "og:url", v.url),
    tag("property", "og:image", v.image),
    tag("property", "og:site_name", v.site),
    tag("name", "twitter:card", v.image ? "summary_large_image" : "summary"),
  ]
    .filter(Boolean)
    .join("\n");
  return (
    <Split>
      <div className="stack">
        <OptionsForm options={options} values={v} onChange={setValues} />
        <p className="muted">
          Title: {v.title.length} of about 60 characters. Description: {v.description.length} of about 155.
        </p>
      </div>
      <div className="stack">
        <AreaField label="Paste this inside <head>" value={html} mono rows={14} />
        <CopyButton text={html} variant="primary" />
      </div>
    </Split>
  );
}
