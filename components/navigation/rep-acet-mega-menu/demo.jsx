import React, { useState } from "react";
import "./styles.css";
import { motion, MotionConfig } from "motion/react";
const photos = [
  new URL("./assets/0.jpg", import.meta.url).href,
  new URL("./assets/1.jpg", import.meta.url).href,
  new URL("./assets/2.jpg", import.meta.url).href,
];
export default function Demo() {
  const [active, set] = useState(null),
    labels = ["Design", "Spaces", "Studio"],
    titles = ["Form studies", "City index", "Our practice"],
    notes = [
      "Explore texture, rhythm and structure.",
      "A guide to vertical urban living.",
      "Meet the people behind our projects.",
    ];
  return (
    <MotionConfig reducedMotion="user">
      <section className="rep-acet-mega-menu">
        <nav
          className="panel"
          onPointerLeave={() => set(null)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) set(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") set(null);
          }}
        >
          {labels.map((x, j) => (
            <button
              key={x}
              onFocus={() => set(j)}
              onPointerEnter={() => set(j)}
              onClick={() => set(j)}
              aria-expanded={j === active}
            >
              {x}
            </button>
          ))}
          {active !== null && (
            <motion.div
              className="panel"
              initial={{ opacity: 0, y: -10 }}
              animate={{
                opacity: 1,
                y: 0,
                x: (active - 1) * Math.min(80, innerWidth * 0.025),
              }}
              transition={{ type: "spring", stiffness: 280, damping: 25 }}
            >
              <img src={photos[active]} alt="" key={active} />
              <aside>
                <small>0{active + 1} / COLLECTION</small>
                <h2>{titles[active]}</h2>
                <p>{notes[active]}</p>
              </aside>
            </motion.div>
          )}
        </nav>
      </section>
    </MotionConfig>
  );
}
