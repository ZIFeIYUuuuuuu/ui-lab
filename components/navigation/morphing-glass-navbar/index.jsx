import React, { useState, useRef, useEffect } from "react";
import "./styles.css";
const titles = ["纸上的建筑", "铅字的温度", "留白的尺度"];
export default function GlassNavbar() {
  const [compact, set] = useState(false),
    timer = useRef(),
    canvas = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <section
      className="atlas-scroll"
      tabIndex={0}
      aria-label="滚动浏览设计文集"
      ref={canvas}
      onScroll={(e) => {
        set(e.currentTarget.scrollTop > 12);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => set(false), 650);
      }}
    >
      <nav data-compact={compact}>
        <b>◈　Atlas</b>
        <button
          onClick={() => {
            const el = canvas.current;
            const next =
              (Math.round(el.scrollTop / el.clientHeight) + 1) % titles.length;
            el.scrollTo({
              top: next * el.clientHeight,
              behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
                ? "instant"
                : "smooth",
            });
          }}
        >
          下一篇 ↗
        </button>
      </nav>
      {titles.map((t, i) => (
        <article key={t}>
          <small>ATLAS JOURNAL　 /　 VOL. 0{i + 1}</small>
          <h2>{t}</h2>
          <p>设计随笔　·　阅读手记</p>
        </article>
      ))}
    </section>
  );
}
