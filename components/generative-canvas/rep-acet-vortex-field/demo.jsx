import React from "react";
export default function Demo() {
  const ref = React.useRef(null);
  React.useLayoutEffect(() => {
    const root = ref.current,
      $ = (s) => root.querySelector(s),
      reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const c = $("canvas"),
      ctx = c.getContext("2d"),
      rand = Math.random;
    let w,
      h,
      id,
      last = 0;
    function resize() {
      w = c.clientWidth;
      h = c.clientHeight;
      const d = Math.min(devicePixelRatio, 2);
      c.width = w * d;
      c.height = h * d;
      ctx.scale(d, d);
    }
    resize();
    const ro = new ResizeObserver(() => {
      resize();
      if (reduced) draw(0);
    });
    ro.observe(c);
    const points = Array.from({ length: 1050 }, () => [
      rand(),
      rand() * 6.283,
      rand(),
    ]);
    function draw(now) {
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#02020825";
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (const [seed, a, k] of points) {
        const r = (seed + 10 - ((now * 0.000065 * (0.6 + k)) % 1)) % 1,
          theta = a + Math.sin(a * 5) * 0.18 + 3 * r + now * 0.000075;
        ctx.beginPath();
        for (let j = 0; j < 6; j++) {
          const v = r + j * 0.006,
            b = theta + j * 0.018;
          ctx.lineTo(
            w * 0.5 + w * v * 0.74 * Math.cos(b),
            h * 0.5 +
              h * v * 0.69 * Math.sin(b) +
              h * 0.08 * Math.sin(7 * v + 2 * b),
          );
        }
        ctx.strokeStyle =
          "hsla(" +
          (182 + 125 * k + 35 * Math.sin(a)) +
          ",100%,68%," +
          Math.min(0.45, r * 2) +
          ")";
        ctx.lineWidth = 0.32 + 0.82 * k;
        ctx.stroke();
      }
      if (!reduced) id = requestAnimationFrame(draw);
    }
    draw(0);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(id);
    };
  }, []);
  return (
    <main ref={ref}>
      <canvas />
      <section>
        <h1>Into the vortex.</h1>
        <p>A vortex of light and motion.</p>
      </section>
    </main>
  );
}
