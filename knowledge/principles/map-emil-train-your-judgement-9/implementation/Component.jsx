import React, { useRef, useState } from "react";
import { Segmented } from "antd";
import Fade from "@mui/material/Fade";
import "./styles.css";

export default function TimingBlindReview({ avoid = false }) {
  const [value, select] = useState("A"),
    [reveal, show] = useState(false),
    [log, record] = useState([]),
    last = useRef(null);
  return (
    <section className="fn-lab">
      <Segmented
        aria-label="盲评版本"
        options={["A", "B"]}
        value={value}
        onChange={(v) => {
          const now = performance.now();
          select(v);
          record((a) => [
            ...a,
            v +
              (last.current
                ? " · " + Math.round(now - last.current) + " ms"
                : ""),
          ]);
          last.current = now;
        }}
      />
      <Fade key={value} in appear timeout={value === "A" ? 90 : 380}>
        <article className="fn-paper">印样详情 · 封面套色</article>
      </Fade>
      <button onClick={() => show(true)}>记录判断并揭晓</button>
      <output>
        {avoid || reveal ? "A 90ms / B 380ms" : ""} {log.join(" → ")}
      </output>
    </section>
  );
}
