"use client";

import { AreaField, Results, Split, useIncomingText, useJob } from "@/components/kit";
import { hashText, md5 } from "@/lib/crypto";

export default function HashGenerator() {
  const [text, setText] = useIncomingText("hello");
  const { data } = useJob(async () => {
    const [sha1, sha256, sha384, sha512] = await Promise.all((["SHA-1", "SHA-256", "SHA-384", "SHA-512"] as const).map((name) => hashText(text, name)));
    return { "SHA-256": sha256, MD5: md5(new TextEncoder().encode(text)), "SHA-1": sha1, "SHA-384": sha384, "SHA-512": sha512 };
  }, [text]);
  return (
    <Split>
      <AreaField label="Text" value={text} onChange={setText} mono />
      <Results rows={Object.entries(data ?? {})} />
    </Split>
  );
}
