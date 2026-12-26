/** Finds the video id in any kind of YouTube link. */
export function youtubeId(link: string): string | null {
  const match = /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:\S*&)?v=|shorts\/|embed\/|live\/|v\/))([\w-]{11})(?![\w-])/i.exec(link.trim());
  return match?.[1] ?? null;
}
