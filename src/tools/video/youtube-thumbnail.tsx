"use client";

import { useState } from "react";
import { Note, TextField, useIncomingText } from "@/components/kit";
import { youtubeId } from "@/lib/youtube";

const sizes = [
  ["maxresdefault", "Full size, 1280 × 720"],
  ["sddefault", "Medium, 640 × 480"],
  ["hqdefault", "Small, 480 × 360"],
] as const;

export default function YoutubeThumbnail() {
  const [link, setLink] = useIncomingText();
  const [missing, setMissing] = useState("");
  const id = youtubeId(link);
  return (
    <div className="stack narrow">
      <TextField label="YouTube link" value={link} onChange={setLink} inputMode="url" placeholder="https://www.youtube.com/watch?v=…" />
      {link && !id && <Note>That does not look like a YouTube video link yet.</Note>}
      {id &&
        sizes.map(([file, label]) => {
          const url = `https://i.ytimg.com/vi/${id}/${file}.jpg`;
          if (missing === url) return null;
          return (
            <figure key={file} className="stack">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="preview" src={url} alt={`Thumbnail, ${label}`} onError={() => setMissing(url)} />
              <figcaption>
                <a href={url} target="_blank" rel="noreferrer">
                  Open {label}
                </a>
              </figcaption>
            </figure>
          );
        })}
      {id && <Note>Open a picture, then right-click or press and hold to save it.</Note>}
    </div>
  );
}
