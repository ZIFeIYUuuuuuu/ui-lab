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
      <section className="r31">
        <Panel />
      </section>
    </MotionConfig>
  );
}
import { Sparkles, RotateCw, ChevronUp, LockKeyhole } from "lucide-react";
const copy = [
  "Start with a single focal point. Give the eye somewhere to land before adding detail.",
  "Use contrast to signal hierarchy. Weight can do more than size alone.",
  "Leave room between ideas. Silence creates a natural rhythm for reading.",
];
function Panel() {
  const [phase, set] = useState("idle"),
    reduced = useReducedMotion();
  const open = phase === "open",
    scan = phase === "scan";
  return (
    <article>
      <header className="row">
        <i />
        <LockKeyhole />
        form.press
        <button
          className="end"
          onClick={() => set(scan || open ? "idle" : "scan")}
        >
          {open ? <ChevronUp /> : <Sparkles />}
          {scan ? "Cancel" : open ? "Collapse" : "Summarize"}
        </button>
        {open && (
          <button aria-label="Replay" onClick={() => set("scan")}>
            <RotateCw />
          </button>
        )}
      </header>
      <motion.div
        initial={false}
        animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
        style={{ overflow: "hidden" }}
      >
        <ol>
          {copy.map((x) => (
            <li key={x}>{x.split(".")[0]}.</li>
          ))}
        </ol>
      </motion.div>
      <main>
        <small>DESIGN NOTES　 /　 08</small>
        <h2>Composing with space</h2>
        {copy.map((x) => (
          <p key={x}>{x}</p>
        ))}
      </main>
      {scan && (
        <motion.aside
          initial={{ top: "15%" }}
          animate={{ top: "100%" }}
          transition={{ duration: reduced ? 0 : 1.15, ease: "easeInOut" }}
          onAnimationComplete={() => set((x) => (x === "scan" ? "open" : x))}
        />
      )}
    </article>
  );
}
