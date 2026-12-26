"use client";

import { useState } from "react";
import { Button, ErrorNote, Progress, Results } from "@/components/kit";

const HOST = "https://speed.cloudflare.com";
const median = (values: number[]) => [...values].sort((a, b) => a - b)[values.length >> 1];

async function measurePing() {
  const times: number[] = [];
  for (let i = 0; i < 6; i++) {
    const start = performance.now();
    await (await fetch(`${HOST}/__down?bytes=0&r=${Math.random()}`, { cache: "no-store" })).arrayBuffer();
    times.push(performance.now() - start);
  }
  // The first request also opens the connection.
  return median(times.slice(1));
}

/** Uses larger and larger transfers until one takes long enough to trust. */
async function measure(send: (bytes: number) => Promise<unknown>, sizes: number[]) {
  let best = 0;
  for (const bytes of sizes) {
    const start = performance.now();
    await send(bytes);
    const seconds = (performance.now() - start) / 1000;
    best = Math.max(best, (bytes * 8) / seconds / 1e6);
    if (seconds > 2.5) break;
  }
  return best;
}

const download = (bytes: number) => fetch(`${HOST}/__down?bytes=${bytes}&r=${Math.random()}`, { cache: "no-store" }).then((response) => (response.ok ? response.arrayBuffer() : Promise.reject(new Error())));
const upload = (bytes: number) => fetch(`${HOST}/__up`, { method: "POST", body: new Blob([new Uint8Array(bytes)]) });

export default function InternetSpeedTest() {
  const [stage, setStage] = useState("");
  const [result, setResult] = useState<{ down?: number; up?: number; ping?: number }>({});
  const [error, setError] = useState("");
  async function run() {
    setError("");
    setResult({});
    try {
      setStage("Checking delay");
      const ping = await measurePing();
      setResult({ ping });
      setStage("Testing download");
      const down = await measure(download, [1e5, 1e6, 1e7, 2.5e7]);
      setResult({ ping, down });
      setStage("Testing upload");
      const up = await measure(upload, [1e5, 1e6, 5e6, 1e7]);
      setResult({ ping, down, up });
    } catch {
      setError("The test could not finish. Check your connection, or turn off an ad blocker for this page.");
    } finally {
      setStage("");
    }
  }
  const show = (value?: number) => (value === undefined ? "…" : `${value.toFixed(value < 10 ? 1 : 0)} Mbps`);
  return (
    <div className="stack narrow">
      {result.ping !== undefined && (
        <Results
          rows={[
            ["Download", show(result.down), "main"],
            ["Upload", show(result.up)],
            ["Delay (ping)", `${Math.round(result.ping)} ms`],
          ]}
        />
      )}
      {stage && <Progress label={stage} />}
      {error && <ErrorNote>{error}</ErrorNote>}
      <Button variant="primary" className="wide" disabled={!!stage} onClick={run}>
        {result.up ? "Test again" : "Start test"}
      </Button>
      <p className="muted">Uses up to about 50 MB of data. Video calls need around 4 Mbps each way.</p>
    </div>
  );
}
