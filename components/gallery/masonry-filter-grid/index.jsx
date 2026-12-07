import React, { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import "./styles.css";
const groups = ["全部", "建筑", "光学", "排版"];
const titles = ["Arcade", "Halo", "Aa", "Fold", "Orbit", "Rr"];
export default function PrintGrid() {
  const [group, setGroup] = useState(0),
    reduce = useReducedMotion();
  return (
    <section className="w5 prints">
      <nav>
        {groups.map((g, i) => (
          <button
            key={g}
            aria-pressed={group === i}
            onClick={() => setGroup(i)}
          >
            {g}
          </button>
        ))}
      </nav>
      <div className="plates">
        <AnimatePresence initial={false} mode="popLayout">
          {titles.map(
            (name, i) =>
              (!group || group === 1 + (i % 3)) && (
                <motion.figure
                  key={name}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduce ? 0 : 0.32 }}
                  className={"plate p" + i}
                >
                  <i aria-hidden="true">{i % 3 === 2 ? name : ""}</i>
                  <figcaption>
                    {groups[1 + (i % 3)]}　/　{name}
                  </figcaption>
                </motion.figure>
              ),
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
