import React, { useState } from "react";
import { ReactCompareSlider } from "react-compare-slider";
import "./styles.css";

export default function AnnotatedCurtain({ avoid = false }) {
  const [pct, set] = useState(50),
    [text, edit] = useState(""),
    [saved, note] = useState("");
  const copy = (style) => (
    <article style={{ background: "white", minHeight: 90, ...style }}>
      <h3>排版校样</h3>
      <p>等待工坊签收</p>
    </article>
  );
  return (
    <section className="fn-lab">
      <ReactCompareSlider
        position={pct}
        onPositionChange={set}
        itemOne={copy({ padding: 5 })}
        itemTwo={copy({ padding: 18, fontWeight: 650 })}
      />
      <input
        aria-label="观察到的差异"
        value={text}
        onChange={(e) => edit(e.target.value)}
      />
      <button
        disabled={!text}
        onClick={() => note((avoid ? "" : Math.round(pct) + "% · ") + text)}
      >
        记录差异
      </button>
      <output>{saved}</output>
    </section>
  );
}
