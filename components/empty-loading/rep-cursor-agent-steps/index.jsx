import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import "./styles.css";
import {
  FileText,
  SquarePen,
  Terminal,
  Check,
  Pause,
  Play,
  RotateCcw,
  ChevronRight,
} from "lucide-react";
const steps = [
  [
    FileText,
    "Read file",
    "price.ts",
    'export const format = (n: number) =>\n  "$" + n',
  ],
  [SquarePen, "Edit code", "+1 −1", '−  "$" + n\n+  "$" + n.toFixed(2)'],
  [
    Terminal,
    "Run tests",
    "price.test.ts",
    "$ npm test -- price\nFormatting · 3 cases",
  ],
];
export default function Steps() {
  const [tick, set] = useState(0),
    [paused, pause] = useState(false),
    [expanded, toggle] = useState([]),
    reduce = useReducedMotion();
  const current = Math.floor(tick / 30),
    done = current === 3;
  useEffect(() => {
    if (!paused && !done) {
      const id = setInterval(() => set((n) => Math.min(90, n + 1)), 100);
      return () => clearInterval(id);
    }
  }, [paused, done]);
  return (
    <main className="r23">
      <article>
        <header>
          <strong>Format currency values</strong>
          <button
            disabled={done}
            aria-label={paused ? "Resume" : "Pause"}
            onClick={() => pause(!paused)}
          >
            {paused ? <Play /> : <Pause />}
          </button>
          <button
            aria-label="Replay"
            onClick={() => {
              set(0);
              pause(false);
              toggle([]);
            }}
          >
            <RotateCcw />
          </button>
        </header>
        {steps.map(([Icon, name, label, output], i) => {
          const open = expanded.includes(i),
            active = i === current;
          return (
            <section key={name} data-active={active}>
              <button
                aria-expanded={open}
                onClick={() =>
                  toggle((prev) =>
                    open ? prev.filter((x) => x !== i) : [...prev, i],
                  )
                }
              >
                <Icon />
                {name}
                <small>{label}</small>
                {i < current ? (
                  <Check color="#22835a" />
                ) : active ? (
                  <i
                    style={
                      reduce
                        ? undefined
                        : {
                            background:
                              "conic-gradient(#22835a " +
                              (tick % 30) * 12 +
                              "deg,#dfe8e2 0)",
                          }
                    }
                  />
                ) : null}
                <ChevronRight
                  style={{ transform: open ? "rotate(90deg)" : "" }}
                />
              </button>
              <motion.div
                initial={false}
                animate={{ height: open ? "auto" : 0, opacity: +open }}
                transition={
                  reduce
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 410, damping: 36 }
                }
              >
                <pre>
                  {i > current ? "Queued" : output}
                  {i === 2 && done ? "\n✓ 3 passed (demo)" : ""}
                </pre>
              </motion.div>
            </section>
          );
        })}
        <footer aria-live="polite">
          {done ? "Completed" : paused ? "Paused" : steps[current][1] + "…"} ·{" "}
          {current}/3 <span>Agent demo</span>
        </footer>
      </article>
    </main>
  );
}
