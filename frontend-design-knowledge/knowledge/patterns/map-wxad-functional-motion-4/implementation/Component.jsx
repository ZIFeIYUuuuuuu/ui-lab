import React, { useLayoutEffect, useRef, useState } from "react";
import "./styles.css";

export default function Component({ avoid = false }) {
  const [lo, setLo] = useState(38),
    [hi, setHi] = useState(65),
    [merged, merge] = useState(false);
  const track = useRef(null),
    labels = useRef([]);
  useLayoutEffect(() => {
    const check = () => {
      const [a, b] = labels.current.map((el) => el.getBoundingClientRect());
      merge((prev) => a.right + (prev ? 8 : 2) > b.left);
    };
    check();
    const ob = new ResizeObserver(check);
    ob.observe(track.current);
    return () => ob.disconnect();
  }, [lo, hi]);
  return (
    <section className="fn-lab" aria-label="移动范围端点">
      <div
        ref={track}
        style={{ position: "relative", margin: "0 24px", height: 42 }}
      >
        {[lo, hi].map((v, i) => (
          <span
            key={i}
            ref={(el) => (labels.current[i] = el)}
            style={{
              position: "absolute",
              left: v + "%",
              transform: "translateX(-50%)",
              visibility: merged && !avoid ? "hidden" : "visible",
            }}
          >
            {v} 元
          </span>
        ))}
        {merged && !avoid && (
          <b
            style={{
              position: "absolute",
              left: (lo + hi) / 2 + "%",
              transform: "translateX(-50%)",
              whiteSpace: "nowrap",
            }}
          >
            {lo}–{hi} 元
          </b>
        )}
      </div>
      <label>
        最低{" "}
        <input
          type="range"
          value={lo}
          onChange={(e) => setLo(Math.min(+e.target.value, hi))}
        />
      </label>
      <label>
        最高{" "}
        <input
          type="range"
          value={hi}
          onChange={(e) => setHi(Math.max(+e.target.value, lo))}
        />
      </label>
    </section>
  );
}
