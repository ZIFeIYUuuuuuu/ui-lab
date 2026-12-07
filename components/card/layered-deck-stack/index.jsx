import React, { useState, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import "./styles.css";
const titles = ["Contour", "Strata", "Meridian", "Echo"];
export default function Deck() {
  const [cards, setCards] = useState([0, 1, 2, 3]),
    [direction, setDirection] = useState(0),
    busy = useRef(false),
    reduce = useReducedMotion();
  function advance(d) {
    if (!busy.current) {
      busy.current = true;
      setDirection(d);
    }
  }
  function finish() {
    setCards((c) => [...c.slice(1), c[0]]);
    setDirection(0);
    busy.current = false;
  }
  return (
    <section className="w5 deck">
      <div className="stack">
        {cards.map((id, i) => (
          <motion.article
            key={id}
            className={"leaf leaf" + id}
            style={{ zIndex: 4 - i }}
            drag={!i && !direction ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.8}
            onDragEnd={(_, info) => {
              if (Math.abs(info.offset.x) > 55)
                advance(Math.sign(info.offset.x));
            }}
            animate={{
              x: !i && direction ? direction * 320 : 0,
              y: i * -7,
              rotate: i * 2,
              scale: 1 - i * 0.037,
              opacity: !i && direction ? 0 : 1,
            }}
            transition={
              reduce
                ? { duration: 0 }
                : { type: "spring", stiffness: 360, damping: 31 }
            }
            onAnimationComplete={!i && direction ? finish : undefined}
          >
            <small>纸样收藏　/　0{id + 1}</small>
            <strong>{titles[id]}</strong>
          </motion.article>
        ))}
      </div>
      <nav>
        <span aria-live="polite">0{cards[0] + 1} / 04</span>
        <button disabled={!!direction} onClick={() => advance(1)}>
          下一张 →
        </button>
      </nav>
    </section>
  );
}
