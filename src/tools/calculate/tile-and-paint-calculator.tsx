"use client";

import { createCalculator } from "@/components/factories/calculator";
import { num, pick } from "@/components/kit";

export default createCalculator({
  options: {
    job: pick("I am", "tiles", { tiles: "Tiling", paint: "Painting" }),
    length: num("Room length", 4, { min: 0, unit: "m" }),
    width: num("Room width", 3, { min: 0, unit: "m" }),
    height: num("Wall height", 2.7, { min: 0, unit: "m", when: (v) => v.job === "paint" }),
    skip: num("Doors and windows", 4, { min: 0, unit: "m²", when: (v) => v.job === "paint" }),
    coats: num("Coats", 2, { min: 1, step: 1, when: (v) => v.job === "paint" }),
    cover: num("One litre covers", 10, { min: 0.1, unit: "m²", when: (v) => v.job === "paint" }),
    tileL: num("Tile length", 60, { min: 1, unit: "cm", when: (v) => v.job === "tiles" }),
    tileW: num("Tile width", 60, { min: 1, unit: "cm", when: (v) => v.job === "tiles" }),
    spare: num("Extra for cuts", 10, { min: 0, unit: "%", when: (v) => v.job === "tiles" }),
  },
  compute(v) {
    if (v.job === "tiles") {
      const floor = v.length * v.width;
      const tile = (v.tileL * v.tileW) / 10000;
      const count = Math.ceil((floor / tile) * (1 + v.spare / 100) - 1e-9);
      return [
        ["Buy", `${count} tiles`, "main"],
        ["Floor area", `${floor.toFixed(2)} m² (${(floor * 10.7639).toFixed(0)} sq ft)`],
      ];
    }
    const walls = Math.max(0, 2 * (v.length + v.width) * v.height - v.skip);
    return [
      ["Buy", `${((walls * v.coats) / v.cover).toFixed(1)} L`, "main"],
      ["Wall area", `${walls.toFixed(1)} m² (${(walls * 10.7639).toFixed(0)} sq ft)`],
    ];
  },
});
