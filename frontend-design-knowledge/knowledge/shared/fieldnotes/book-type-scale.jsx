import React, { useState, useId } from "react";
export default function Specimen({ avoid = false }) {
  const [size, setSize] = useState(16),
    [more, setMore] = useState(false),
    uid = useId();
  return (
    <>
      <label>
        阅读字号 {size}px{" "}
        <input
          type="range"
          min="13"
          max="26"
          value={size}
          onChange={(e) => setSize(+e.target.value)}
        />
      </label>
      <article
        className="fn-paper"
        style={{
          fontSize: size,
          maxWidth: avoid ? "none" : "44ch",
          lineHeight: avoid ? 1.05 : 1.65,
          letterSpacing: avoid ? ".12em" : "normal",
        }}
      >
        <header
          style={{
            display: "flex",
            alignItems: avoid ? "center" : "baseline",
            gap: 8,
            flexWrap: "wrap",
          }}
        >
          <h3 style={{ fontSize: size * 1.5, lineHeight: 1.15 }}>版心与留白</h3>
          <small style={{ fontSize: 12, letterSpacing: avoid ? "0" : ".09em" }}>
            FIELD NOTES
          </small>
        </header>
        <p>
          把印张放到窗边，先读完一段，再沿着行尾回到下一行的开头。缩小画布或增大字号，观察视线需要走多远。
        </p>
        <a
          href={"#" + uid}
          style={{ textDecoration: avoid ? "none" : "underline" }}
          onClick={(e) => {
            e.preventDefault();
            setMore(!more);
          }}
        >
          查看排印注记
        </a>
        {more && <p id={uid}>正文与图版分别限宽。</p>}
      </article>
    </>
  );
}
