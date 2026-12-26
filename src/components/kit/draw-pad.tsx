"use client";

import { useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";

export interface Stroke {
  color: string;
  size: number;
  erase?: boolean;
  points: [number, number][];
}

interface Props {
  width: number;
  height: number;
  strokes: Stroke[];
  onChange: (strokes: Stroke[]) => void;
  pen: { color: string; size: number; erase?: boolean };
  canvasRef: RefObject<HTMLCanvasElement | null>;
  label: string;
}

function paint(context: CanvasRenderingContext2D, { points, color, size, erase }: Stroke) {
  context.globalCompositeOperation = erase ? "destination-out" : "source-over";
  context.strokeStyle = color;
  context.lineWidth = size;
  context.lineCap = "round";
  context.lineJoin = "round";
  context.beginPath();
  context.moveTo(...points[0]);
  // Curve through the midpoints for a smooth line.
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    context.quadraticCurveTo(x, y, (x + points[i + 1][0]) / 2, (y + points[i + 1][1]) / 2);
  }
  context.lineTo(...points[points.length - 1]);
  context.stroke();
}

/** A surface to draw on with a mouse, finger or stylus. */
export function DrawPad({ width, height, strokes, onChange, pen, canvasRef, label }: Props) {
  const [live, setLive] = useState<Stroke | null>(null);
  const drawing = useRef(false);

  useEffect(() => {
    const context = canvasRef.current?.getContext("2d");
    if (!context) return;
    context.globalCompositeOperation = "source-over";
    context.clearRect(0, 0, width, height);
    for (const stroke of live ? [...strokes, live] : strokes) paint(context, stroke);
  }, [strokes, live, width, height, canvasRef]);

  const at = (event: PointerEvent<HTMLCanvasElement>): [number, number] => {
    const box = event.currentTarget.getBoundingClientRect();
    return [((event.clientX - box.left) / box.width) * width, ((event.clientY - box.top) / box.height) * height];
  };
  function finish() {
    drawing.current = false;
    if (live) onChange([...strokes, live]);
    setLive(null);
  }
  return (
    <canvas
      ref={canvasRef}
      className="paper"
      width={width}
      height={height}
      role="img"
      aria-label={label}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        drawing.current = true;
        setLive({ ...pen, points: [at(event)] });
      }}
      onPointerMove={(event) => {
        if (!drawing.current) return;
        const point = at(event);
        setLive((stroke) => stroke && { ...stroke, points: [...stroke.points, point] });
      }}
      onPointerUp={finish}
      onPointerCancel={finish}
    />
  );
}
