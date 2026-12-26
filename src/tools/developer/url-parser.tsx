"use client";

import { AreaField, ErrorNote, Results, Split, useIncomingText } from "@/components/kit";

export default function UrlParser() {
  const [text, setText] = useIncomingText("https://shop.example.com:8080/tea/green?size=large&sort=price#reviews");
  let url: URL | null = null;
  try {
    url = new URL(text.trim());
  } catch {
    // Explained below.
  }
  return (
    <Split>
      <AreaField label="Link" value={text} onChange={setText} rows={5} mono />
      {url ? (
        <div className="stack">
          <Results
            rows={[
              ["Protocol", url.protocol.replace(":", "")],
              ["Host", url.hostname],
              ["Port", url.port || "Default"],
              ["Path", decodeURI(url.pathname.replace(/%(?![\da-f]{2})/gi, "%25"))],
              ["Hash", url.hash || "None"],
            ]}
          />
          {url.searchParams.size > 0 && (
            <>
              <h2>Query</h2>
              <Results rows={[...url.searchParams].map(([key, value], i) => [`${i + 1}. ${key}`, value || "(empty)"])} />
            </>
          )}
        </div>
      ) : (
        text && <ErrorNote>That is not a complete link. It should start with https://</ErrorNote>
      )}
    </Split>
  );
}
