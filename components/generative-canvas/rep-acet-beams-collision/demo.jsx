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
    const beams = Array.from({ length: 16 }, () => [
      rand(),
      rand(),
      1400 + rand() * 2100,
    ]);
    function draw(now) {
      ctx.clearRect(0, 0, w, h);
      const floor = h * 0.85;
      for (const [u, offset, duration] of beams) {
        const t = (now / duration + offset) % 1,
          x = u * w;
        if (t < 0.75) {
          const y = (floor * t) / 0.75,
            start = x + (floor - y) * 0.24,
            g = ctx.createLinearGradient(0, y - 100, 0, y);
          g.addColorStop(0, "transparent");
          g.addColorStop(1, "#ac91ff");
          ctx.strokeStyle = g;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(start + 24, y - 100);
          ctx.lineTo(start, y);
          ctx.stroke();
        } else {
          const f = (t - 0.75) * 4;
          ctx.fillStyle = "rgba(182,159,255," + (1 - f) + ")";
          for (let j = 0; j < 24; j++)
            ctx.fillRect(
              x + Math.sin(j * 23) * 80 * f,
              floor - (65 + 55 * Math.cos(j)) * f + 85 * f * f,
              2,
              2,
            );
        }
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
        <h2>When beams collide,</h2>
        <h1>magic happens.</h1>
      </section>
    </main>
  );
}
