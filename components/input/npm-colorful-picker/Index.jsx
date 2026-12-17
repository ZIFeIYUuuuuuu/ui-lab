import React, { useState } from "react";
import { HsvColorPicker } from "react-colorful";
import "./demo.css";
export default function Demo() {
  const [c, set] = useState({ h: 258, s: 76, v: 93 });
  const lightness = c.v * (1 - c.s / 200);
  const saturation =
    lightness === 0 || lightness === 100
      ? 0
      : ((c.v - lightness) * 100) / Math.min(lightness, 100 - lightness);
  const color = `hsl(${c.h} ${saturation}% ${lightness}%)`;
  return (
    <main>
      <HsvColorPicker color={c} onChange={set} />
      <nav>
        <i style={{ background: color }} />
        <output>
          HSV　{c.h}°　{c.s}%　{c.v}%
        </output>
      </nav>
    </main>
  );
}
