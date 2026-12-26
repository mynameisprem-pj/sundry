"use client";

import { AreaField, Button, ErrorNote, Note, Results, Split, useIncomingText, type Row } from "@/components/kit";
import { decodeBase64 } from "@/lib/base64";

const SAMPLE = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI0MiIsIm5hbWUiOiJBc2hhIiwiaWF0IjoxNzY3MjI1NjAwLCJleHAiOjE3OTg3NjE2MDB9.c2lnbmF0dXJl";

function decode(token: string) {
  const parts = token.trim().replace(/^Bearer\s+/i, "").split(".");
  if (parts.length !== 3) throw new Error("A JWT has three parts with dots between them.");
  try {
    return { header: JSON.parse(decodeBase64(parts[0])), payload: JSON.parse(decodeBase64(parts[1])) as Record<string, unknown> };
  } catch {
    throw new Error("This token could not be read. Check that all of it was copied.");
  }
}

export default function JwtDecoder() {
  const [token, setToken] = useIncomingText();
  let result: ReturnType<typeof decode> | null = null;
  let problem = "";
  try {
    if (token.trim()) result = decode(token);
  } catch (error) {
    problem = (error as Error).message;
  }
  const times: Row[] = result
    ? (["iat", "nbf", "exp"] as const).flatMap((key): Row[] => {
        const value = result.payload[key];
        return typeof value === "number" ? [[{ iat: "Issued", nbf: "Valid from", exp: "Expires" }[key], new Date(value * 1000).toLocaleString()]] : [];
      })
    : [];
  return (
    <Split>
      <div className="stack">
        <AreaField label="Token" value={token} onChange={setToken} mono placeholder="eyJ…" />
        {!token && <Button onClick={() => setToken(SAMPLE)}>Try an example</Button>}
        <Note>The token is only read, not verified. Anyone can read a JWT, so never put secrets in one.</Note>
      </div>
      <div className="stack">
        {problem && <ErrorNote>{problem}</ErrorNote>}
        {result && (
          <>
            {times.length > 0 && <Results rows={times} />}
            <AreaField label="Payload" value={JSON.stringify(result.payload, null, 2)} mono rows={10} />
            <AreaField label="Header" value={JSON.stringify(result.header, null, 2)} mono rows={5} />
          </>
        )}
      </div>
    </Split>
  );
}
