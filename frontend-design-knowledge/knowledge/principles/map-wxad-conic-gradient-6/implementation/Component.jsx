import React, { useEffect, useRef, useState } from "react";
import "./styles.css";

export default function Component({ avoid = false }) {
  const ring = useRef(null),
    anim = useRef(null);
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    anim.current = ring.current.animate(
      [{ transform: "rotate(0turn)" }, { transform: "rotate(1turn)" }],
      { duration: 3600, iterations: Infinity },
    );
    return () => anim.current?.cancel();
  }, []);
  useEffect(() => {
    const a = anim.current;
    if (!a || !count) return;
    if (avoid) {
      a.currentTime = 0;
      return;
    }
    a.updatePlaybackRate(3);
    const t = setTimeout(() => a.updatePlaybackRate(1), 450);
    return () => clearTimeout(t);
  }, [count, avoid]);
  return (
    <section className="fn-lab" aria-label="切换下一页">
      <button onClick={() => setCount(count + 1)}>下一页</button>
      <div
        ref={ring}
        style={{
          width: 72,
          height: 72,
          borderRadius: "50%",
          background: "conic-gradient(#126952, #d9ede0 65%, #126952)",
          maskImage: "radial-gradient(transparent 54%,black 55%)",
        }}
      />
      <output>第 {count + 1} 页</output>
    </section>
  );
}
