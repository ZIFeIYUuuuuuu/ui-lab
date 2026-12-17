import React, { useRef, useState, useEffect } from "react";
import "./styles.css";
import * as Icon from "lucide-react";
export default function Demo() {
  const [active, set] = useState(false);
  const field = useRef(),
    canvas = useRef(),
    frame = useRef();
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  function submit(e) {
    e.preventDefault();
    const f = field.current,
      c = canvas.current;
    if (!f.value.trim() || active) return;
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) {
      f.value = "";
      return;
    }
    set(true);
    const w = (c.width = f.clientWidth),
      h = (c.height = f.clientHeight),
      ctx = c.getContext("2d");
    ctx.fillStyle = "white";
    ctx.font = getComputedStyle(f).font;
    ctx.textBaseline = "middle";
    ctx.fillText(f.value, -f.scrollLeft, h / 2);
    const pixels = ctx.getImageData(0, 0, w, h).data,
      points = [];
    for (let j = 0; j < w * h; j++) {
      const alpha = pixels[j * 4 + 3] / 255;
      if (alpha)
        points.push([
          j % w,
          Math.floor(j / w),
          alpha,
          Math.random() * 72 + 12,
          Math.random() * 40 - 20,
        ]);
    }
    const start = performance.now();
    function draw(now) {
      ctx.clearRect(0, 0, w, h);
      for (const [x, y, a, v, d] of points) {
        const p = Math.max(0, (now - start - (x / w) * 320) / 640);
        ctx.globalAlpha = a * Math.max(0, 1 - p);
        ctx.fillRect(x + v * p * p, y + d * p, 1, 1);
      }
      if (now - start < 980) frame.current = requestAnimationFrame(draw);
      else {
        f.value = "";
        set(false);
        f.focus();
      }
    }
    frame.current = requestAnimationFrame(draw);
  }
  return (
    <section className="rep-acet-vanish-search">
      <form className="panel row" onSubmit={submit}>
        <Icon.Search size={19} />
        <div>
          <input
            aria-label="Search"
            ref={field}
            readOnly={active}
            placeholder="What are you looking for?"
          />
          <canvas ref={canvas} />
        </div>
        <button disabled={active} aria-label="Submit">
          <Icon.ArrowRight size={18} />
        </button>
      </form>
    </section>
  );
}
