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
      <section className="r30">
        <Panel />
      </section>
    </MotionConfig>
  );
}
import { Sparkles, CornerDownLeft, History } from "lucide-react";
const issues = [
  ["Polish onboarding", "In progress"],
  ["Review mobile navigation", "Blocked"],
  ["Publish release notes", "Done"],
];
const questions = [
  "What’s in progress?",
  "What’s blocked?",
  "What shipped this week?",
];
function Panel() {
  const [q, query] = useState(""),
    [a, answer] = useState(null),
    [n, select] = useState(0),
    field = useRef();
  const list = questions.filter((x) =>
    x.toLowerCase().includes(q.toLowerCase()),
  );
  function reset(v = "") {
    query(v);
    answer(null);
    select(0);
    field.current.focus();
  }
  function ask(x) {
    if (!x) return;
    answer(x);
    query(x);
    field.current.focus();
    field.current.select();
  }
  return (
    <article
      onKeyDown={(e) => {
        if (e.key === "Escape") reset();
        if (e.target !== field.current || a || !list.length) return;
        if (e.key === "Enter") ask(list[n]);
        if (["ArrowDown", "ArrowUp"].includes(e.key)) {
          e.preventDefault();
          select(
            (n + (e.key === "ArrowDown" ? 1 : -1) + list.length) % list.length,
          );
        }
      }}
    >
      <div className="row">
        <Sparkles />
        <input
          autoFocus
          ref={field}
          aria-label="Search questions"
          placeholder="Ask about this cycle…"
          value={q}
          onChange={(e) => reset(e.target.value)}
        />
        <button onClick={() => reset()}>
          <kbd>Esc</kbd>
        </button>
      </div>
      <motion.div
        style={{ overflow: "hidden" }}
        initial={false}
        animate={{ height: a ? "auto" : 0, opacity: a ? 1 : 0 }}
      >
        {a &&
          issues.map(
            ([title, state], i) =>
              questions[i] === a && (
                <p key={title}>
                  <small>
                    ENG–10{i}　 /　 {state}
                  </small>
                  <br />
                  {title}
                </p>
              ),
          )}
      </motion.div>
      {!a && (
        <>
          <small>Suggested questions</small>
          {list.map((x, i) => (
            <button
              key={x}
              aria-pressed={i === n}
              onPointerMove={() => select(i)}
              onClick={() => ask(x)}
            >
              {i === n && <motion.i layoutId="active" />}
              <History />
              {x}
              {i === n && <CornerDownLeft className="end" />}
            </button>
          ))}
          {!list.length && <p>No matching questions</p>}
        </>
      )}
      <footer className="row">
        <small>Cycle 24 · {issues.length} issues</small>
        <span className="end" />
        {a ? (
          "Reset with Esc"
        ) : (
          <>
            <kbd>↑</kbd>
            <kbd>↓</kbd> Navigate <kbd>↵</kbd> Ask
          </>
        )}
      </footer>
    </article>
  );
}
