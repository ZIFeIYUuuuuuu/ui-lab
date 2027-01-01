import React, { useEffect, useState } from "react";
import { ArrowLeft, Check, CheckCheck, RotateCcw, Trash2 } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import "./style.css";

const names = ["Desert road", "Lakeside cabin", "Neon alley", "Deer in Yosemite"];
const photos = names.map((name, index) => ({ name, src: "./assets/photo-" + (index + 1) + ".jpg" }));

export default function TrashInteraction({ items = photos, onTrash, onRestore }) {
  const [selected, setSelected] = useState([]);
  const [removed, setRemoved] = useState([]);
  const [phase, setPhase] = useState("pick");
  const reduced = useReducedMotion();
  const inBin = phase !== "pick";
  const falling = phase === "falling";
  const available = items.filter((item) => !removed.includes(item));
  const transition = reduced ? { duration: 0 } : { type: "spring", stiffness: 220, damping: 23 };

  useEffect(() => {
    if (!falling) return;
    const timer = setTimeout(
      () => {
        setRemoved((previous) => previous.concat(selected));
        setSelected([]);
        setPhase("pick");
      },
      reduced ? 0 : 760,
    );
    return () => clearTimeout(timer);
  }, [phase, falling, reduced, selected]);

  function back() {
    if (falling) return;
    if (inBin) setPhase("pick");
    else setSelected([]);
  }

  return (
    <section
      className="trash-study"
      aria-label="Photo selection"
      data-phase={phase}
      onKeyDown={(event) => {
        if (event.key === "Escape" && (inBin || selected.length)) {
          event.preventDefault();
          back();
        }
      }}
    >
      <div className="toss-stage">
        <AnimatePresence>
          {inBin && (
            <motion.div
              className="toss-bin"
              key="bin"
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={transition}
            />
          )}
        </AnimatePresence>
        {available.map((item, index) => {
          const order = selected.indexOf(item);
          const checked = order >= 0;
          const pile = order - (selected.length - 1) / 2;
          const width = available.length === 1 ? 1 : 2;
          const count = Math.min(width, available.length - Math.floor(index / width) * width);
          const left = ((index % width) - (count - 1) / 2) * 116;
          const top = (Math.floor(index / width) - (Math.ceil(available.length / width) - 1) / 2) * 116;
          const pose =
            falling && checked
              ? { x: 0, y: 25, rotate: 0, scale: 0.4, opacity: 0, filter: "blur(8px)" }
              : inBin
                ? {
                    x: checked ? pile * 8 : left,
                    y: checked ? -36 + Math.abs(pile) * 8 : top,
                    rotate: checked ? pile * 13 : 0,
                    scale: checked ? 0.62 : 0.8,
                    opacity: checked ? 1 : 0,
                    filter: checked ? "blur(0px)" : "blur(8px)",
                  }
                : { x: left, y: top, rotate: 0, scale: 1, opacity: 1, filter: "blur(0px)" };
          return (
            <motion.button
              key={item.src}
              type="button"
              aria-label={item.name}
              aria-pressed={checked}
              aria-hidden={inBin}
              disabled={inBin}
              initial={false}
              animate={pose}
              transition={
                reduced
                  ? { duration: 0 }
                  : falling
                    ? { duration: 0.21, delay: order * 0.025 }
                    : {
                        ...transition,
                        delay: inBin && checked ? Math.max(0, order) * 0.035 : 0,
                        opacity: { duration: 0.16 },
                      }
              }
              className="toss-photo"
              style={{ zIndex: checked ? order + 2 : 1 }}
              onClick={() =>
                setSelected(checked ? selected.filter((photo) => photo !== item) : selected.concat(item))
              }
            >
              <img src={item.src} alt="" draggable={false} />
              <span>{checked && <Check size={12} strokeWidth={2.5} />}</span>
            </motion.button>
          );
        })}
        {inBin && (
          <motion.div
            className="toss-rim"
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={transition}
          />
        )}
      </div>
      <div className="toss-actions">
        <AnimatePresence initial={false} mode="wait">
          {inBin ? (
            <motion.div
              key="confirm"
              className="toss-confirm"
              initial={{ opacity: 0, filter: "blur(4px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.15 }}
            >
              <button type="button" aria-label="Cancel" disabled={falling} onClick={back}>
                <ArrowLeft size={17} />
              </button>
              <button
                ref={(button) => button?.focus({ preventScroll: true })}
                type="button"
                disabled={falling}
                onClick={() => {
                  setPhase("falling");
                  onTrash?.(selected);
                }}
              >
                Trash {selected.length} {selected.length === 1 ? "Photo" : "Photos"}
              </button>
            </motion.div>
          ) : selected.length ? (
            <motion.div
              key="tools"
              className="toss-tools"
              initial={{ opacity: 0, y: 8, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6 }}
              transition={transition}
            >
              <button type="button" onClick={back}>
                <ArrowLeft />
                Back
              </button>
              <button type="button" onClick={() => setPhase("review")}>
                <Trash2 />
                Trash
              </button>
              <button type="button" onClick={() => setSelected(available)}>
                <CheckCheck />
                All
              </button>
            </motion.div>
          ) : removed.length ? (
            <button
              key="reset"
              className="toss-reset"
              type="button"
              onClick={() => {
                onRestore?.(removed);
                setRemoved([]);
              }}
            >
              <RotateCcw size={15} />
              Restore {removed.length}
            </button>
          ) : null}
        </AnimatePresence>
      </div>
    </section>
  );
}
