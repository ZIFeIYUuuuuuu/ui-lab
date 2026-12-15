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
      <section className="r32">
        <Panel />
      </section>
    </MotionConfig>
  );
}
import {
  GitBranch,
  ChevronsUpDown,
  Check,
  Search,
  Triangle,
} from "lucide-react";
const choices = [
  ["Orbit", "Studio", "Personal"],
  ["web", "docs", "console"],
  ["main", "preview", "staging"],
];
function Panel() {
  const [values, set] = useState(choices.map((x) => x[0])),
    [level, show] = useState(-1),
    [q, query] = useState("");
  const root = useRef(),
    buttons = useRef([]);
  function toggle(i) {
    query("");
    show(i);
  }
  useEffect(() => {
    function close(e) {
      if (!root.current.contains(e.target)) show(-1);
    }
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);
  const items = choices[level]?.filter((x) =>
    x.toLowerCase().includes(q.toLowerCase()),
  );
  function close() {
    buttons.current[level]?.focus();
    toggle(-1);
  }
  function pick(x) {
    set(values.map((v, i) => (i === level ? x : v)));
    close();
  }
  return (
    <nav
      className="row"
      ref={root}
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
    >
      {values.map((v, i) => (
        <React.Fragment key={i}>
          {i > 0 && <em>/</em>}
          <button
            aria-expanded={level === i}
            ref={(el) => (buttons.current[i] = el)}
            onClick={() => toggle(level === i ? -1 : i)}
          >
            {[<i />, <Triangle fill="currentColor" />, <GitBranch />][i]}
            {v}
            <ChevronsUpDown />
          </button>
        </React.Fragment>
      ))}
      <AnimatePresence>
        {level >= 0 && (
          <motion.article
            key={level}
            style={{
              left: ["0%", "23%", "auto"][level],
              right: level === 2 ? 0 : "auto",
            }}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5, pointerEvents: "none" }}
          >
            <label>
              <Search />
              <input
                autoFocus
                placeholder={
                  "Find " + ["team", "project", "branch"][level] + "…"
                }
                value={q}
                onChange={(e) => query(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && items.length) {
                    e.preventDefault();
                    pick(items[0]);
                  }
                }}
              />
            </label>
            {items.map((x) => (
              <button key={x} onClick={() => pick(x)}>
                <b
                  style={{
                    background: x === values[level] ? "#18af68" : "#bbb",
                  }}
                />
                {x}
                {x === values[level] && <Check className="end" />}
              </button>
            ))}
            {!items.length && <p>No matches</p>}
          </motion.article>
        )}
      </AnimatePresence>
    </nav>
  );
}
