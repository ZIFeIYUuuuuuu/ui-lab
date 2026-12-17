import React, { useState, useEffect, useRef } from "react";
import {
  motion,
  MotionConfig,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";
import { ArrowUpRight, X } from "lucide-react";
import "./style.css";
const images = [
  new URL("./assets/1470071459604-3b5ec3a7fe05.jpg", import.meta.url).href,
  new URL("./assets/1464822759023-fed622ff2c3b.jpg", import.meta.url).href,
  new URL("./assets/1518837695005-2083093ee35b.jpg", import.meta.url).href,
  new URL("./assets/1470770841072-f978cf4d019e.jpg", import.meta.url).href,
];

function Example() {
  const reduce = useReducedMotion();
  const [id, set] = useState(null),
    buttons = useRef([]),
    close = useRef(null);
  const titles = ["Highlands", "Summit", "Blue Hour", "Haven"];
  useEffect(() => {
    if (id !== null) close.current?.focus();
  }, [id]);
  function dismiss() {
    set(null);
    requestAnimationFrame(() => buttons.current[id]?.focus());
  }
  return (
    <>
      <div className="grid" inert={id !== null}>
        {images.map((src, i) => (
          <motion.button
            ref={(b) => {
              buttons.current[i] = b;
            }}
            key={src}
            layoutId={"card" + i}
            style={{ borderRadius: 21 }}
            onClick={() => set(i)}
          >
            <motion.img layoutId={"pic" + i} src={src} alt={titles[i]} />
            <motion.strong layoutId={"name" + i}>
              {titles[i]} <ArrowUpRight size={18} />
            </motion.strong>
          </motion.button>
        ))}
      </div>
      <AnimatePresence>
        {id !== null && (
          <motion.aside
            initial={{ backgroundColor: "rgba(0,0,0,0)" }}
            animate={{ backgroundColor: "rgba(0,0,0,.75)" }}
            exit={{ backgroundColor: "rgba(0,0,0,0)" }}
            onClick={dismiss}
            onKeyDown={(e) => {
              if (e.key === "Escape") dismiss();
              if (e.key === "Tab") e.preventDefault();
            }}
          >
            <motion.article
              role="dialog"
              aria-modal="true"
              aria-label={titles[id]}
              layoutId={"card" + id}
              style={{ borderRadius: 21 }}
              onClick={(e) => e.stopPropagation()}
            >
              <motion.img
                layoutId={"pic" + id}
                src={images[id]}
                alt={titles[id]}
              />
              <motion.strong layoutId={"name" + id}>{titles[id]}</motion.strong>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                Field notes · 0{id + 1}
                <br />
                {
                  [
                    "Mist drifts over the hills before dawn.",
                    "The last ridge catches the afternoon sun.",
                    "A study of the ocean in fading light.",
                    "A quiet shelter at the edge of the lake.",
                  ][id]
                }
              </motion.p>
              <button aria-label="Close" ref={close} onClick={dismiss}>
                <X />
              </button>
            </motion.article>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
export default function Demo() {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ type: "spring", stiffness: 340, damping: 27 }}
    >
      <main className="r-grid-detail">
        <Example />
      </main>
    </MotionConfig>
  );
}
