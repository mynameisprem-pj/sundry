"use client";

import { useState, type ReactNode } from "react";
import { ErrorNote, FileDrop, messageOf, Progress } from "@/components/kit";
import { heightOf, loadImage, widthOf } from "@/lib/image";
import { IMAGE_ACCEPT, type Picture } from "./image-tool";

/** Asks for one picture, then hands it to the tool. */
export function PictureGate({ children }: { children: (picture: Picture, reset: () => void) => ReactNode }) {
  const [picture, setPicture] = useState<Picture | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function open([file]: File[]) {
    setBusy(true);
    setError("");
    try {
      const image = await loadImage(file);
      setPicture({ file, image, width: widthOf(image), height: heightOf(image) });
    } catch (problem) {
      setError(messageOf(problem));
    } finally {
      setBusy(false);
    }
  }

  if (picture) return children(picture, () => setPicture(null));
  return (
    <div className="stack">
      <FileDrop accept={IMAGE_ACCEPT} onFiles={open} label="Choose a picture" />
      {busy && <Progress label="Opening" />}
      {error && <ErrorNote>{error}</ErrorNote>}
    </div>
  );
}
