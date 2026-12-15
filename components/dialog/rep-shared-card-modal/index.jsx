import React, { useState, useRef, useId, useLayoutEffect } from "react";
import {
  motion,
  LayoutGroup,
  useReducedMotion,
  AnimatePresence,
} from "motion/react";
import { X, ArrowUpRight } from "lucide-react";
import lake from "./assets/lake.jpg";
import "./styles.css";
export default function SharedCard() {
  const [open, set] = useState(false),
    reduce = useReducedMotion(),
    id = useId(),
    button = useRef(null),
    close = useRef(null),
    started = useRef(false);
  useLayoutEffect(() => {
    if (started.current)
      (open ? close : button).current?.focus({ preventScroll: true });
    started.current = true;
  }, [open]);
  const spring = reduce
    ? { duration: 0 }
    : { type: "spring", stiffness: 385, damping: 35 };
  const photo = (
    <motion.img
      layoutId="photo"
      transition={spring}
      src={lake}
      draggable={false}
      alt="A cabin beside an alpine lake"
    />
  );
  return (
    <LayoutGroup id={id}>
      <section
        className="scm"
        onKeyDown={(e) => {
          if (e.key === "Escape") set(false);
        }}
      >
        <motion.button
          ref={button}
          className="cover"
          layoutId="card"
          transition={spring}
          style={{ borderRadius: 24, visibility: open ? "hidden" : "visible" }}
          onClick={() => set(true)}
        >
          {photo}
          <span>DOLOMITES / ITALY</span>
          <strong>Lago di Braies</strong>
          <i>
            <ArrowUpRight size={19} />
          </i>
        </motion.button>
        <AnimatePresence>
          {open && (
            <motion.div
              className="shade"
              initial={{ backgroundColor: "#12161b00" }}
              animate={{ backgroundColor: "#12161b80" }}
              exit={{ backgroundColor: "#12161b00" }}
              transition={{ duration: reduce ? 0 : 0.24 }}
              onClick={(e) => {
                if (e.target === e.currentTarget) set(false);
              }}
            >
              <motion.article
                role="dialog"
                aria-modal="true"
                aria-label="Lago di Braies"
                layoutId="card"
                style={{ borderRadius: 26 }}
                transition={spring}
                drag="y"
                dragConstraints={{ top: 0, bottom: 0 }}
                dragElastic={{ top: 0.03, bottom: 0.65 }}
                dragMomentum={false}
                whileDrag={reduce ? {} : { scale: 0.94 }}
                onDragEnd={(_, info) => {
                  if (info.offset.y > 55 || info.velocity.y > 550) set(false);
                }}
              >
                {photo}
                <motion.footer
                  layout="position"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduce ? 0 : 0.16 }}
                >
                  <strong>Lago di Braies</strong>
                  <p>
                    At first light, the boathouse and the peaks of the Dolomites
                    meet in the still water of this South Tyrolean lake.
                  </p>
                </motion.footer>
                <button
                  ref={close}
                  aria-label="Close"
                  onKeyDown={(e) => {
                    if (e.key === "Tab") e.preventDefault();
                  }}
                  onClick={() => set(false)}
                >
                  <X size={18} />
                </button>
              </motion.article>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </LayoutGroup>
  );
}
