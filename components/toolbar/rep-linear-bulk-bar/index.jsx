import React, { useState, useRef, useEffect } from "react";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useReducedMotion,
} from "motion/react";
import "./styles.css";
export default function App() {
  const reduced = useReducedMotion();
  return (
    <MotionConfig
      reducedMotion="user"
      transition={
        reduced
          ? { duration: 0 }
          : { type: "spring", stiffness: 390, damping: 34 }
      }
    >
      <section className="r33">
        <Panel />
      </section>
    </MotionConfig>
  );
}
import { Circle, CheckCircle2, Archive, X, Undo2, Layers } from "lucide-react";
const titles = [
  "Refine command menu",
  "Audit contrast ratios",
  "Update icon library",
  "Review keyboard shortcuts",
];
function Panel() {
  const [selected, set] = useState([]),
    [done, finish] = useState([]),
    [hidden, archive] = useState([]);
  return (
    <>
      <article>
        <header className="row">
          <Layers />
          Design backlog <small>{titles.length - hidden.length}</small>
          {hidden.length > 0 && (
            <button className="end" onClick={() => archive([])}>
              <Undo2 />
              Restore
            </button>
          )}
        </header>
        {titles.map(
          (x, i) =>
            !hidden.includes(i) && (
              <motion.label layout="position" key={i}>
                <input
                  type="checkbox"
                  checked={selected.includes(i)}
                  onChange={(e) =>
                    set(
                      e.target.checked
                        ? [...selected, i]
                        : selected.filter((j) => j !== i),
                    )
                  }
                />
                <small>DES-{124 - i}</small>
                {done.includes(i) ? (
                  <CheckCircle2 color="#7568de" />
                ) : (
                  <Circle color="#abb0b9" />
                )}
                {x}
                <b className="end">{["JK", "AR", "SL", "JK"][i]}</b>
              </motion.label>
            ),
        )}
      </article>
      <AnimatePresence>
        {!!selected.length && (
          <motion.footer
            layout
            className="row"
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
          >
            <strong>{selected.length} selected</strong>
            <button
              onClick={() => {
                finish([...new Set([...done, ...selected])]);
                set([]);
              }}
            >
              <CheckCircle2 />
              Done
            </button>
            <button
              onClick={() => {
                archive([...hidden, ...selected]);
                set([]);
              }}
            >
              <Archive />
              Archive
            </button>
            <button aria-label="Cancel" onClick={() => set([])}>
              <X />
            </button>
          </motion.footer>
        )}
      </AnimatePresence>
    </>
  );
}
