import React, { useRef, useEffect } from "react";
import "./styles.css";
export default function Demo() {
  const canvas = useRef();
  useEffect(() => {
    const c = canvas.current,
      ctx = c.getContext("2d"),
      reduce = matchMedia("(prefers-reduced-motion:reduce)");
    let frame;
    const stars = Array.from({ length: 1700 }, () => [
      Math.random(),
      Math.random(),
      Math.random() * 1.2,
      Math.random(),
    ]);
    function paint(ms) {
      cancelAnimationFrame(frame);
      const w = c.clientWidth,
        h = c.clientHeight,
        d = Math.min(devicePixelRatio, 2),
        t = ms * 0.00074;
      if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) {
        c.width = Math.round(w * d);
        c.height = Math.round(h * d);
        ctx.scale(d, d);
      }
      ctx.clearRect(0, 0, w, h);
      for (const [x, y, s, a] of stars) {
        ctx.globalAlpha =
          (0.52 + 0.48 * Math.sin(t * a * 5 + x * 50)) * (1 - y);
        ctx.fillStyle = a > 0.45 ? "white" : "#88bbff";
        ctx.beginPath();
        ctx.arc(x * w, y * h, s, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduce.matches) frame = requestAnimationFrame(paint);
    }
    const observer = new ResizeObserver(() => paint(performance.now()));
    observer.observe(c);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <section className="rep-acet-sparkles-core">
      <canvas ref={canvas} />
      <h1>Stardust</h1>
    </section>
  );
}
