"use client";

import { createCalculator } from "@/components/factories/calculator";
import { num, pick } from "@/components/kit";
import { formatNumber } from "@/lib/format";

const flat = ["rectangle", "triangle", "circle"];

export default createCalculator({
  options: {
    shape: pick("Shape", "rectangle", { rectangle: "Rectangle", triangle: "Triangle", circle: "Circle", box: "Box", cylinder: "Cylinder", sphere: "Ball", cone: "Cone" }),
    length: num("Length", 5, { min: 0, when: (v) => v.shape === "rectangle" || v.shape === "box" }),
    width: num("Width", 3, { min: 0, when: (v) => v.shape === "rectangle" || v.shape === "box" }),
    base: num("Base", 4, { min: 0, when: (v) => v.shape === "triangle" }),
    radius: num("Radius", 2, { min: 0, when: (v) => ["circle", "cylinder", "sphere", "cone"].includes(String(v.shape)) }),
    height: num("Height", 2, { min: 0, when: (v) => ["triangle", "box", "cylinder", "cone"].includes(String(v.shape)) }),
  },
  compute({ shape, length: l, width: w, base, radius: r, height: h }) {
    const f = (n: number) => formatNumber(n, 4);
    const circle = Math.PI * r * r;
    const round = 2 * Math.PI * r;
    const [size, name, other] = {
      rectangle: [l * w, "Edge all round", 2 * (l + w)],
      triangle: [(base * h) / 2, "", 0],
      circle: [circle, "Edge all round", round],
      box: [l * w * h, "Outside surface", 2 * (l * w + l * h + w * h)],
      cylinder: [circle * h, "Outside surface", 2 * circle + round * h],
      sphere: [(4 / 3) * circle * r, "Outside surface", 4 * circle],
      cone: [(circle * h) / 3, "Outside surface", circle + Math.PI * r * Math.hypot(r, h)],
    }[shape] as [number, string, number];
    return [[flat.includes(shape) ? "Area" : "Volume", f(size), "main"], ...(name ? ([[name, f(other)]] as [string, string][]) : [])];
  },
  note: "Use the same unit for every side. The answer is in that unit squared or cubed.",
});
