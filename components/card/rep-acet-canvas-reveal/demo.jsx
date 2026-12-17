import React from "react";
export default function Demo() {
  const ref = React.useRef(null);
  React.useLayoutEffect(() => {
    const root = ref.current,
      $ = (s) => root.querySelector(s),
      reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = $("canvas").getContext("2d");
    let t = 0.33,
      goal = t,
      frame;
    function draw() {
      t = reduced ? goal : t + (goal - t) * 0.09;
      ctx.clearRect(0, 0, 480, 600);
      for (let x = 0; x < 480; x += 9)
        for (let y = 0; y < 600; y += 9) {
          const d = Math.hypot(x - 240, y - 300) / 390,
            s = Math.sin(x * 47 + y * 53);
          ctx.fillStyle =
            d + s * 0.08 < t
              ? "hsl(" +
                (184 + d * 115 + s * 13) +
                " 93% " +
                (48 + s * 22) +
                "%)"
              : "#202230";
          ctx.fillRect(x, y, 6, 6);
        }
      if (Math.abs(goal - t) > 0.002) frame = requestAnimationFrame(draw);
    }
    draw();
    const change = (v) => {
      goal = v;
      cancelAnimationFrame(frame);
      draw();
    };
    $("article").onpointerenter = () => change(1.1);
    $("article").onpointerleave = () => change(0.33);
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <main ref={ref}>
      <article>
        <canvas width="480" height="600" />
        <h2>
          ✧<br />
          Nexus
        </h2>
      </article>
    </main>
  );
}
