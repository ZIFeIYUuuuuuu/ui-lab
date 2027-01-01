import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import "./style.css";

const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });

function glyphs(text) {
  const counts = new Map();
  return Array.from(segmenter.segment(text), ({ segment }) => {
    const occurrence = counts.get(segment) || 0;
    counts.set(segment, occurrence + 1);
    return { character: segment, id: JSON.stringify([segment, occurrence]) };
  });
}

export default function TextMorphing({ initial = "Compile", final = "Code", interval = 2000 }) {
  const reduced = useReducedMotion();
  const [words, setWords] = useState([initial, final]);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [editing, setEditing] = useState(false);
  const characters = glyphs(words[index]);
  const next = () => setIndex((current) => 1 - current);
  useEffect(() => {
    if (reduced || paused || editing) return;
    const timer = setInterval(next, interval);
    return () => clearInterval(timer);
  }, [paused, editing, reduced, interval]);
  return (
    <section className="morph-type" aria-label="Text morphing">
      <button
        className="type-stage"
        aria-label={reduced ? "Switch word" : paused ? "Resume morphing" : "Pause morphing"}
        onClick={() => {
          if (reduced) next();
          else setPaused(!paused);
        }}
      >
        <span
          className="type-word"
          aria-label={words[index]}
          style={{ fontSize: "min(24px, " + 72 / Math.max(1, characters.length) + "vw)" }}
        >
          <AnimatePresence initial={false} mode="popLayout">
            {characters.map(({ character, id }) => (
              <motion.span
                key={id}
                layout="position"
                aria-hidden="true"
                initial={{ opacity: 0, y: reduced ? 0 : -7 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reduced ? 0 : 7 }}
                transition={
                  reduced
                    ? { duration: 0 }
                    : {
                        duration: 0.32,
                        ease: [0.2, 0.76, 0.3, 1],
                        layout: { type: "spring", stiffness: 280, damping: 28 },
                      }
                }
              >
                {character}
              </motion.span>
            ))}
          </AnimatePresence>
        </span>
      </button>
      <div className="type-fields">
        {["Initial", "Final"].map((name, pos) => (
          <label key={name}>
            {name}
            <input
              value={words[pos]}
              maxLength={18}
              onFocus={() => {
                setIndex(pos);
                setEditing(true);
              }}
              onBlur={() => setEditing(false)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                  event.currentTarget.blur();
                  next();
                }
              }}
              onChange={(event) =>
                setWords(words.map((word, which) => (which === pos ? event.target.value : word)))
              }
            />
          </label>
        ))}
      </div>
    </section>
  );
}
