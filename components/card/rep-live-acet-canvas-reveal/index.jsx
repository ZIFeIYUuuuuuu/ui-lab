import React, { useState, useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
const cards = [
  ["Sheetal is Nisha", "#00d7bf"],
  ["Nisha is Munni", "#f65ead"],
  ["Munni is Aditi", "#24bfff"],
];
function Pixels({ index, reduce }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current,
      ctx = canvas.getContext("2d");
    let frame,
      start = performance.now(),
      last = -100;
    const dots = [];
    for (let y = 0; y < 478; y += 3)
      for (let x = 0; x < 223; x += 3)
        dots.push([
          x,
          y,
          Math.hypot(x - 111, y - 239) / (index === 1 ? 220 : 390) +
            Math.random() * 0.18,
          Math.random(),
        ]);
    function draw(now) {
      if (!reduce) frame = requestAnimationFrame(draw);
      if (now - last < 40) return;
      last = now;
      let t = reduce ? 3 : (now - start) / 1000;
      ctx.clearRect(0, 0, 446, 956);
      for (const [x, y, delay, seed] of dots) {
        if (t < delay) continue;
        ctx.fillStyle = index === 1 && seed < 0.5 ? "#a855f7" : cards[index][1];
        ctx.globalAlpha =
          (0.56 + 0.44 * Math.sin(30 * seed + Math.floor(t * 5) * seed * 10)) *
          (index === 1 ? 0.45 : 1);
        ctx.fillRect(x * 2, y * 2, index === 1 ? 4 : 5, index === 1 ? 4 : 5);
      }
    }
    draw(start);
    return () => cancelAnimationFrame(frame);
  }, [index, reduce]);
  return (
    <canvas
      ref={ref}
      width="446"
      height="956"
      className="absolute inset-0 size-full"
      style={{ maskImage: "linear-gradient(black 16%,transparent)" }}
    />
  );
}
function Card({ index, title }) {
  const [on, set] = useState(false),
    reduce = useReducedMotion();
  return (
    <button
      aria-label={title}
      onPointerEnter={() => set(true)}
      onPointerLeave={() => set(false)}
      onFocus={() => set(true)}
      onBlur={() => set(false)}
      className="relative flex flex-1 items-center justify-center h-[480px] border border-white/20 text-white"
    >
      {[
        "-top-3 -left-3",
        "-top-3 -right-3",
        "-bottom-3 -left-3",
        "-bottom-3 -right-3",
      ].map((pos) => (
        <svg key={pos} className={"absolute size-6 " + pos} viewBox="0 0 24 24">
          <path
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="1.5"
            d="M12 6v12m6-6H6"
          />
        </svg>
      ))}
      <AnimatePresence>
        {on && (
          <motion.div
            className={
              "absolute inset-0 bg-linear-to-t from-gray-950 to-84% to-transparent " +
              ["bg-teal-950", "bg-black", "bg-sky-700"][index]
            }
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.25 }}
          >
            <Pixels index={index} reduce={reduce} />
            {index === 1 && <div className="absolute inset-0 bg-black/65" />}
          </motion.div>
        )}
      </AnimatePresence>
      <div className="relative">
        <motion.svg
          className="mx-auto size-10"
          viewBox="0 0 66 65"
          animate={{ opacity: on ? 0 : 1, y: on && !reduce ? -16 : 0 }}
          transition={{ duration: reduce ? 0 : 0.2 }}
        >
          <path
            d="M8 8C55 19 58 28 58 31S48 45 9 57"
            fill="none"
            stroke="currentColor"
            strokeWidth="15"
            strokeLinecap="round"
          />
        </motion.svg>
        <motion.h2
          className="mt-4 text-xl font-bold tracking-[0.015em]"
          initial={false}
          animate={{ opacity: +on, y: on && !reduce ? -8 : 0 }}
          transition={{ duration: reduce ? 0 : 0.2 }}
        >
          {title}
        </motion.h2>
      </div>
    </button>
  );
}
export default function Reveal() {
  return (
    <div className="flex gap-4 px-8 py-20 bg-black">
      {cards.map(([title], index) => (
        <Card key={title} title={title} index={index} />
      ))}
    </div>
  );
}
