import React, { useState } from "react";
import "./styles.css";
export default function Component({ avoid = false }) {
  const [angle, setAngle] = useState(0),
    words = ["INK", "TYP", "ART", "SET"];
  const transform = (a) => "rotate(" + a + " 100 100)";
  function glyph(word, j, i) {
    return (
      <text
        key={j}
        transform={transform(j * 90)}
        x="100"
        y={72 - i * 19}
        textAnchor="middle"
        fontFamily="monospace"
      >
        {word[i]}
      </text>
    );
  }
  return (
    <section className="fn-lab" aria-label="旋转相同字符索引的轨道">
      <button onClick={() => setAngle((a) => a + 30)}>旋转 30°</button>
      <svg
        viewBox="0 0 200 200"
        role="img"
        aria-label={words.join("、")}
        style={{ maxHeight: 170 }}
      >
        {[0, 1, 2].map((i) => (
          <g
            key={i}
            style={
              !avoid
                ? {
                    transform: "rotate(" + angle * (i + 1) + "deg)",
                    transformOrigin: "100px 100px",
                    transition: "transform 240ms",
                  }
                : undefined
            }
          >
            {words.map((word, j) =>
              avoid ? (
                <g
                  key={word}
                  style={{
                    transform: "rotate(" + angle * (i + 1) + "deg)",
                    transformOrigin: "100px 100px",
                    transition: "transform 240ms",
                  }}
                >
                  {glyph(word, j, i)}
                </g>
              ) : (
                glyph(word, j, i)
              ),
            )}
          </g>
        ))}
      </svg>
      <output>
        {angle}° · {avoid ? "12" : "3"} 个运动面
      </output>
    </section>
  );
}
