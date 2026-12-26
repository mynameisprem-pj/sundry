"use client";

import { Download } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button, ErrorNote, messageOf, Note, Progress, TextField, useIncomingText } from "@/components/kit";
import { formatBytes } from "@/lib/format";
import type { MediaItem } from "@/lib/server/media-page";

export default function VideoDownloader() {
  const [link, setLink] = useIncomingText();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [items, setItems] = useState<MediaItem[]>([]);

  async function find(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setItems([]);
    try {
      const response = await fetch(`/api/media?url=${encodeURIComponent(link.trim())}`);
      const body = (await response.json()) as { items?: MediaItem[]; error?: string };
      if (!response.ok || !body.items) throw new Error(body.error ?? "The link could not be checked.");
      setItems(body.items);
    } catch (problem) {
      setError(messageOf(problem));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="stack narrow">
      <form className="stack" onSubmit={find}>
        <TextField label="Link to a video, sound or page" value={link} onChange={setLink} inputMode="url" required placeholder="https://example.com/clip.mp4" />
        <Button type="submit" variant="primary" className="wide" disabled={busy}>
          Find video
        </Button>
      </form>
      {busy && <Progress label="Looking" />}
      {error && <ErrorNote>{error}</ErrorNote>}
      {items.length > 0 && (
        <ul className="file-list" data-testid="outputs">
          {items.map((item) => (
            <li key={item.url} style={{ padding: "0.6rem 0" }}>
              <span className="file-name">{item.name}</span>
              <span className="muted">{item.size ? formatBytes(item.size) : item.type}</span>
              <a className="button primary" href={`/api/media/file?url=${encodeURIComponent(item.url)}`} download={item.name}>
                <Download aria-hidden />
                Save
              </a>
            </li>
          ))}
        </ul>
      )}
      <Note>
        Works with direct file links and with pages that share their video openly. It does not work with YouTube, Instagram, Netflix and other sites that block downloads. Only save what you have the right to
        keep.
      </Note>
    </div>
  );
}
