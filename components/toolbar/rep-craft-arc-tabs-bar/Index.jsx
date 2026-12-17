import React, { useState } from "react";
import { motion, MotionConfig, animate } from "motion/react";
import "./style.css";
export default function Demo() {
  return (
    <MotionConfig reducedMotion="user">
      <Scene />
    </MotionConfig>
  );
}
function Scene() {
  const [n, set] = useState(0);

  const [fold, collapse] = useState(false),
    [active, select] = useState(0);
  return (
    <main style={{ backgroundColor: ["#bbd2fc", "#ffbba2", "#d1baff"][n] }}>
      <nav className="row">
        {["Home", "Design", "Studio"].map((s, i) => (
          <button
            key={s}
            aria-pressed={i === n}
            onClick={() => {
              set(i);
              select(0);
              collapse(false);
            }}
          >
            {s}
          </button>
        ))}
      </nav>
      <button className="group" onClick={() => collapse(!fold)}>
        {fold ? "▸" : "▾"}　Pinned tabs
      </button>
      <motion.div
        animate={{ height: fold ? 0 : "auto", opacity: fold ? 0 : 1 }}
        inert={fold}
      >
        {[
          ["Inbox", "Calendar", "Reading list"],
          ["Figma", "Library", "Moodboard"],
          ["Linear", "Roadmap", "Deployments"],
        ][n].map((s, i) => (
          <button key={s} aria-pressed={active === i} onClick={() => select(i)}>
            {["◈", "◒", "✦"][i]}　{s}
          </button>
        ))}
      </motion.div>
    </main>
  );
}
