import React, { useState } from "react";
import { motion, MotionConfig, useReducedMotion } from "motion/react";
import { Flame } from "lucide-react";
import "./style.css";

function Example() {
  const reduce = useReducedMotion();
  const [cards, set] = useState([0, 0, 1, 2]),
    [zone, over] = useState(null),
    [last, save] = useState(null);
  function hit(e) {
    return document
      .elementsFromPoint(e.clientX, e.clientY)
      .find((node) => node.hasAttribute("data-zone"))?.dataset.zone;
  }
  function drop(i, e) {
    const z = hit(e);
    over(null);
    if (z == null || +z === cards[i]) return;
    save(cards);
    set(cards.map((v, k) => (k === i ? +z : v)));
  }
  return (
    <section>
      {["To do", "In progress", "Done"].map((t, j) => (
        <div key={t} data-zone={j} className={zone === String(j) ? "over" : ""}>
          <small>{t}</small>
          {cards.map(
            (v, i) =>
              v === j && (
                <motion.article
                  layoutId={"task" + i}
                  key={i}
                  drag
                  dragSnapToOrigin
                  dragMomentum={false}
                  whileDrag={{
                    zIndex: 10,
                    scale: 1.04,
                    rotate: -4,
                    pointerEvents: "none",
                  }}
                  onDrag={(e) => over(hit(e))}
                  onDragEnd={(e) => drop(i, e)}
                >
                  <i
                    style={{
                      background: ["#fdbb54", "#9b8cff", "#f68eb1", "#89edc5"][
                        i
                      ],
                    }}
                  />
                  {["Moodboard", "Write copy", "Prototype", "Research"][i]}
                </motion.article>
              ),
          )}
        </div>
      ))}
      <footer data-zone="3" className={zone === "3" ? "hot" : ""}>
        <Flame />
        {zone === "3" ? "Release to burn" : "Drop to burn"}
      </footer>
      {last && (
        <button
          onClick={() => {
            set(last);
            save(null);
          }}
        >
          Undo
        </button>
      )}
    </section>
  );
}
export default function Demo() {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ type: "spring", stiffness: 340, damping: 27 }}
    >
      <main className="r-kanban-burn">
        <Example />
      </main>
    </MotionConfig>
  );
}
