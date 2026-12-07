import React, { useState } from "react";
import ReactCurvedText from "react-curved-text";
export default function ArcTypography({ avoid = false }) {
  const [font, setFont] = useState("Georgia"),
    [title, edit] = useState("W i · 季度排印 III");
  return (
    <section className="fn-lab">
      <label>
        校样字体
        <select value={font} onChange={(e) => setFont(e.target.value)}>
          {["Georgia", "Arial", "monospace"].map((f) => (
            <option key={f}>{f}</option>
          ))}
        </select>
      </label>
      <label>
        环形标题
        <input value={title} onChange={(e) => edit(e.target.value)} />
      </label>
      <ReactCurvedText
        width={245}
        height={150}
        cx={122}
        cy={85}
        rx={96}
        ry={65}
        startOffset={20}
        text={title}
        reversed
        textProps={{
          style: { fontFamily: font, fontSize: 19 },
          ...(avoid
            ? { textLength: 180, lengthAdjust: "spacingAndGlyphs" }
            : {}),
        }}
      />
    </section>
  );
}
