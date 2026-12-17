import React, { useState } from "react";
import "./styles.css";
import { motion, MotionConfig } from "motion/react";
const photos = [
  new URL("./assets/0.jpg", import.meta.url).href,
  new URL("./assets/1.jpg", import.meta.url).href,
  new URL("./assets/2.jpg", import.meta.url).href,
  new URL("./assets/3.jpg", import.meta.url).href,
];
export default function Demo() {
  const [active, set] = useState(null),
    titles = ["Open country", "Green ridges", "Tidal blue", "High alpine"],
    notes = [
      "A last walk in the fading light.",
      "Mist settles in the folds of the hills.",
      "A quiet stretch of the coast.",
      "Snow clings to the upper slopes.",
    ];
  return (
    <MotionConfig reducedMotion="user">
      <section className="rep-acet-layout-grid">
        <div
          className="wall"
          onKeyDown={(e) => {
            if (e.key === "Escape") set(null);
          }}
        >
          {photos.map((url, j) => (
            <div key={j}>
              {active === j && (
                <button
                  className="shade"
                  aria-label="Close photo"
                  onClick={() => set(null)}
                />
              )}
              <motion.button
                layout
                transition={{ type: "spring", stiffness: 270, damping: 31 }}
                aria-expanded={active === j}
                onClick={() => set(active === j ? null : j)}
              >
                <img src={url} alt={titles[j]} />
                {active === j && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <small>LANDSCAPE　/　0{j + 1}</small>
                    <strong>{titles[j]}</strong>
                    {notes[j]}
                  </motion.span>
                )}
              </motion.button>
            </div>
          ))}
        </div>
      </section>
    </MotionConfig>
  );
}
