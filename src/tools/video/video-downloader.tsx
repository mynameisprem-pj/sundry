"use client";

import { Download, ImageDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, ErrorNote, messageOf, Note, Progress, TextField, useIncomingText } from "@/components/kit";
import { closedSite } from "@/lib/closed-sites";
import { formatBytes } from "@/lib/format";
import { handOff } from "@/lib/handoff";
import type { MediaItem } from "@/lib/server/media-page";
import { youtubeId } from "@/lib/youtube";

export default function VideoDownloader() {
  const [link, setLink] = useIncomingText();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [items, setItems] = useState<MediaItem[]>([]);
  const router = useRouter();
  const closed = closedSite(link);

  async function find(event: FormEvent) {
    event.preventDefault();
    if (closed) return;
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
        <TextField label="Link to a video, sound or page" value={link} onChange={(value) => {
            setLink(value);
            setError("");
            setItems([]);
          }} inputMode="url" required placeholder="https://example.com/clip.mp4" />
        {!closed && (
          <Button type="submit" variant="primary" className="wide" disabled={busy}>
            Find video
          </Button>
        )}
      </form>
      {closed && (
        <section className="stack" aria-live="polite">
          <h2>{closed.name} does not let other sites save its videos</h2>
          <p>Here is what you can do instead.</p>
          {closed.ways.map(([whose, how]) => (
            <div key={whose}>
              <h3>{whose}</h3>
              <p>{how}</p>
            </div>
          ))}
          {youtubeId(link) && (
            <Button
              onClick={() => {
                handOff({ text: link });
                router.push("/tools/youtube-thumbnail");
              }}
            >
              <ImageDown aria-hidden />
              Save the thumbnail
            </Button>
          )}
        </section>
      )}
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
