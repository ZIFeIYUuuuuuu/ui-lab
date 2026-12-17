import React, { useState } from "react";
import CurvedText from "react-curved-text";
import "./demo.css";
export default function Demo() {
  const [ry, shape] = useState(92),
    [offset, shift] = useState(0);
  return (
    <main>
      <section>
        <CurvedText
          svgProps={{ viewBox: "0 0 260 260" }}
          width={260}
          height={260}
          cx={130}
          cy={130}
          rx={96}
          ry={ry}
          startOffset={offset}
          text="TYPE STUDIO • TYPE STUDIO • TYPE STUDIO • "
          textProps={{
            style: {
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: 1.1,
              fill: "currentColor",
            },
          }}
        />
        <b>✳</b>
      </section>
      <aside>
        <label>
          Height
          <input
            type="range"
            min="50"
            max="100"
            value={ry}
            onChange={(e) => shape(+e.target.value)}
          />
        </label>
        <label>
          Offset
          <input
            type="range"
            min="0"
            max="80"
            value={offset}
            onChange={(e) => shift(+e.target.value)}
          />
        </label>
      </aside>
    </main>
  );
}
