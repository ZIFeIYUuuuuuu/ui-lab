import React, { useRef, useEffect } from "react";
import "./styles.css";
export default function Demo() {
  const canvas = useRef();
  useEffect(() => {
    const c = canvas.current,
      ctx = c.getContext("2d"),
      reduce = matchMedia("(prefers-reduced-motion:reduce)");
    let frame;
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
      ctx.globalCompositeOperation = "lighter";
      for (let k = 0; k < 6; k++) {
        ctx.strokeStyle = [
          "#2454ff",
          "#4a32ff",
          "#ad43ff",
          "#11dbfd",
          "#37f9c7",
          "#a36bff",
        ][k];
        for (let j = 0; j < 34; j++) {
          ctx.beginPath();
          for (let x = 0; x <= w + 4; x += 4) {
            const u = x / w,
              y =
                h * 0.51 +
                Math.sin(u * 6 + t + k * 0.59 + j * 0.013) * h * 0.135 +
                Math.sin(u * 9 - t * 0.72 + k * 0.47) * h * 0.07 +
                j * 0.63;
            ctx.lineTo(x, y);
          }
          ctx.globalAlpha = j === 0 ? 0.085 : 0.049;
          ctx.lineWidth = j === 0 ? 35 : 1.35;
          ctx.stroke();
        }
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
    <section className="rep-acet-wavy-aurora">
      <canvas ref={canvas} />
      <h1>Aurora</h1>
    </section>
  );
}
