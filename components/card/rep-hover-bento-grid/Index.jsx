import React, { useState } from "react";
import { MotionConfig } from "motion/react";
import "./style.css";
const face = new URL("./assets/face.jpg", import.meta.url).href;
const city = new URL("./assets/city.jpg", import.meta.url).href;
export default function Demo() {
  return (
    <MotionConfig reducedMotion="user">
      <Scene />
    </MotionConfig>
  );
}
function Scene() {
  const [n, set] = useState(0);

  return (
    <main
      onPointerMove={(e) => {
        let r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.transform =
          "perspective(650px) rotateY(" +
          (((e.clientX - r.left) / r.width) * 14 - 7) +
          "deg) rotateX(" +
          (((e.clientY - r.top) / r.height) * -14 + 7) +
          "deg)";
      }}
      onPointerLeave={(e) => (e.currentTarget.style.transform = "")}
    >
      <section className="panel">
        <img src={face} />
        <h2>Mira Lane</h2>
        <small>Product designer</small>
      </section>
      <aside>
        <img src={city} />
        <b>⌖ New York</b>
      </aside>
      <button
        className="panel row spread"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText("mira@example.com");
            set(1);
          } catch {
            set(2);
          }
        }}
      >
        mira@example.com <b>{["Copy ⧉", "Copied ✓", "Select manually"][n]}</b>
      </button>
    </main>
  );
}
