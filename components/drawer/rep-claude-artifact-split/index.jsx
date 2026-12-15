import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import "./styles.css";
import { ChartColumn, ChevronRight, X, Asterisk } from "lucide-react";
const bars = [27, 48, 39, 65, 54, 84, 96];
const svg =
  '<svg viewBox="0 0 210 100" xmlns="http://www.w3.org/2000/svg">\n' +
  bars
    .map(
      (v, i) =>
        '  <rect x="' +
        (i * 30 + 4) +
        '" y="' +
        (100 - v) +
        '" width="22" height="' +
        v +
        '" rx="4" fill="' +
        (i === 6 ? "#c65e39" : "#ead9ca") +
        '"/>',
    )
    .join("\n") +
  "\n</svg>";
export default function Artifact() {
  const [open, set] = useState(false),
    [code, tab] = useState(false),
    reduce = useReducedMotion(),
    trigger = useRef(),
    panel = useRef();
  function close() {
    set(false);
    requestAnimationFrame(() =>
      trigger.current?.focus({ preventScroll: true }),
    );
  }
  useEffect(() => {
    if (open) panel.current.focus({ preventScroll: true });
  }, [open]);
  const transition = reduce
    ? { duration: 0 }
    : { type: "spring", stiffness: 255, damping: 32 };
  return (
    <main
      className="r21"
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
    >
      <section>
        <motion.article
          animate={{ x: open ? "-50%" : "0%" }}
          transition={transition}
          inert={open ? true : undefined}
        >
          <div>Visualize this week’s traffic.</div>
          <Asterisk color="#cb6948" size={31} strokeWidth={3} />
          <p>Visits peaked on Sunday. Here’s how the week unfolded.</p>
          <button ref={trigger} aria-expanded={open} onClick={() => set(true)}>
            <ChartColumn size={23} />
            <span>
              Weekly traffic<small>Interactive chart · v1</small>
            </span>
            <ChevronRight size={17} />
          </button>
        </motion.article>
        <motion.aside
          initial={false}
          ref={panel}
          tabIndex={-1}
          inert={!open ? true : undefined}
          animate={{ x: open ? "0%" : "110%", borderRadius: open ? 16 : 38 }}
          transition={transition}
        >
          <header>
            {["Preview", "Code"].map((t, i) => (
              <button
                key={t}
                aria-pressed={code === !!i}
                onClick={() => tab(!!i)}
              >
                {t}
              </button>
            ))}
            <button aria-label="Close" onClick={close}>
              <X size={17} />
            </button>
          </header>
          {code ? (
            <pre>{svg}</pre>
          ) : (
            <figure>
              Weekly visits<strong>4,130</strong>
              <div dangerouslySetInnerHTML={{ __html: svg }} />
              <footer>
                {[..."MTWTFSS"].map((d, i) => (
                  <span key={i}>{d}</span>
                ))}
              </footer>
            </figure>
          )}
        </motion.aside>
      </section>
    </main>
  );
}
