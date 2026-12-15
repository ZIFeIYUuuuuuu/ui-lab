import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import "./styles.css";
import { ChevronLeft, ChevronRight, X, Globe } from "lucide-react";
const sources = [
  [
    "nasa.gov",
    "Why is the sky blue?",
    "Air molecules scatter shorter blue wavelengths more strongly than red ones.",
    "#285bb7",
  ],
  [
    "noaa.gov",
    "The colors of sunset",
    "Near the horizon, sunlight travels through a longer column of air.",
    "#089aae",
  ],
  [
    "metoffice.gov.uk",
    "Red sky at night",
    "Dust and other tiny particles can intensify the reds and oranges.",
    "#597c28",
  ],
];
export default function Citation() {
  const [active, set] = useState(null),
    [pin, lock] = useState(false),
    timer = useRef(),
    root = useRef(),
    anchor = useRef(),
    reduce = useReducedMotion();
  function stop() {
    clearTimeout(timer.current);
  }
  function close() {
    stop();
    lock(false);
    set(null);
  }
  useEffect(() => {
    function outside(e) {
      if (!root.current.contains(e.target) || !e.target.closest("aside,button"))
        close();
    }
    document.addEventListener("pointerdown", outside);
    return () => {
      stop();
      document.removeEventListener("pointerdown", outside);
    };
  }, []);
  function cite(i, word) {
    return (
      <span>
        {word}
        <button
          aria-expanded={active === i}
          onPointerEnter={(e) => {
            stop();
            if (!pin && e.pointerType === "mouse") {
              anchor.current = e.currentTarget;
              set(i);
            }
          }}
          onPointerLeave={() => {
            if (!pin) timer.current = setTimeout(close, 240);
          }}
          onClick={(e) => {
            stop();
            if (pin && active === i) return close();
            anchor.current = e.currentTarget;
            set(i);
            lock(true);
          }}
        >
          [{i + 1}]
        </button>
      </span>
    );
  }
  let item = sources[active];
  return (
    <main
      className="r20"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          close();
          anchor.current?.focus();
        }
      }}
    >
      <article ref={root}>
        <h2>Why do sunsets turn red?</h2>
        <small>
          <Globe size={16} /> Answer
        </small>
        At noon, air molecules scatter blue light across the {cite(0, "sky.")}{" "}
        At sunset, sunlight travels through more of the {cite(1, "atmosphere.")}{" "}
        Much of the blue scatters away, leaving warm reds and{" "}
        {cite(2, "oranges.")}
        {item && (
          <motion.aside
            style={{
              top: Math.max(
                6,
                anchor.current.getBoundingClientRect().top - 155,
              ),
            }}
            onPointerEnter={stop}
            onPointerLeave={() => {
              if (!pin) timer.current = setTimeout(close, 200);
            }}
            initial={{ opacity: 0, y: reduce ? 0 : 7 }}
            animate={{ opacity: 1, y: 0 }}
            transition={
              reduce
                ? { duration: 0 }
                : { type: "spring", stiffness: 390, damping: 30 }
            }
          >
            <header>
              <b style={{ background: item[3] }}>{item[0][0].toUpperCase()}</b>
              {item[0]}
              <button aria-label="Close" onClick={close}>
                <X size={15} />
              </button>
            </header>
            <strong>{item[1]}</strong>
            {item[2]}
            <footer>
              {active + 1} / 3
              {[-1, 1].map((n) => (
                <button
                  key={n}
                  aria-label={n === 1 ? "Next" : "Previous"}
                  onClick={() => {
                    lock(true);
                    set((active + n + 3) % 3);
                  }}
                >
                  {n === 1 ? (
                    <ChevronRight size={16} />
                  ) : (
                    <ChevronLeft size={16} />
                  )}
                </button>
              ))}
            </footer>
          </motion.aside>
        )}
      </article>
    </main>
  );
}
