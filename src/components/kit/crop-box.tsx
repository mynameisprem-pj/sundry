"use client";

import { useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

type Handle = "nw" | "ne" | "sw" | "se" | "move";
const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/** The largest centred rectangle with this shape. */
export function centred(width: number, height: number, aspect: number | null, fill = 1): Rect {
  if (!aspect) return { x: (width * (1 - fill)) / 2, y: (height * (1 - fill)) / 2, width: width * fill, height: height * fill };
  const w = Math.min(width, height * aspect) * fill;
  return { x: (width - w) / 2, y: (height - w / aspect) / 2, width: w, height: w / aspect };
}

interface Props {
  /** Size of the picture in real pixels. The rectangle uses the same units. */
  width: number;
  height: number;
  value: Rect;
  onChange: (rect: Rect) => void;
  aspect?: number | null;
  children: ReactNode;
}

/** A rectangle to drag and resize on top of a picture. Arrow keys move it too. */
export function CropBox({ width, height, value, onChange, aspect = null, children }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ handle: Handle; startX: number; startY: number; rect: Rect } | null>(null);

  function start(event: PointerEvent, handle: Handle) {
    event.stopPropagation();
    event.preventDefault();
    stage.current?.setPointerCapture(event.pointerId);
    drag.current = { handle, startX: event.clientX, startY: event.clientY, rect: value };
  }

  function move(event: PointerEvent) {
    if (!drag.current || !stage.current) return;
    const { handle, startX, startY, rect } = drag.current;
    const scale = width / stage.current.clientWidth;
    const dx = (event.clientX - startX) * scale;
    const dy = (event.clientY - startY) * scale;
    if (handle === "move") {
      onChange({ ...rect, x: clamp(rect.x + dx, 0, width - rect.width), y: clamp(rect.y + dy, 0, height - rect.height) });
      return;
    }
    const west = handle.includes("w");
    const north = handle.includes("n");
    // The opposite corner stays still while this one moves.
    const fixedX = west ? rect.x + rect.width : rect.x;
    const fixedY = north ? rect.y + rect.height : rect.y;
    const maxWidth = west ? fixedX : width - fixedX;
    const maxHeight = north ? fixedY : height - fixedY;
    const least = Math.min(width, height) * 0.02;
    let nextWidth = clamp(rect.width + (west ? -dx : dx), least, maxWidth);
    let nextHeight = clamp(rect.height + (north ? -dy : dy), least, maxHeight);
    if (aspect) {
      nextWidth = Math.min(Math.max(nextWidth, nextHeight * aspect), maxWidth, maxHeight * aspect);
      nextHeight = nextWidth / aspect;
    }
    onChange({ x: west ? fixedX - nextWidth : fixedX, y: north ? fixedY - nextHeight : fixedY, width: nextWidth, height: nextHeight });
  }

  function onKey(event: KeyboardEvent) {
    const step = (event.shiftKey ? 0.05 : 0.01) * width;
    const by = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
    if (!by) return;
    event.preventDefault();
    onChange({ ...value, x: clamp(value.x + by[0], 0, width - value.width), y: clamp(value.y + by[1], 0, height - value.height) });
  }

  const percent = (part: number, whole: number) => `${(part / whole) * 100}%`;
  return (
    <div ref={stage} className="stage crop-stage" onPointerMove={move} onPointerUp={() => (drag.current = null)} onPointerCancel={() => (drag.current = null)}>
      {children}
      <div
        className="crop-box"
        role="group"
        aria-label="Selected area. Use the arrow keys to move it."
        tabIndex={0}
        style={{ left: percent(value.x, width), top: percent(value.y, height), width: percent(value.width, width), height: percent(value.height, height) }}
        onPointerDown={(event) => start(event, "move")}
        onKeyDown={onKey}
      >
        {(["nw", "ne", "sw", "se"] as const).map((handle) => (
          <i key={handle} className={handle} onPointerDown={(event) => start(event, handle)} />
        ))}
      </div>
    </div>
  );
}
