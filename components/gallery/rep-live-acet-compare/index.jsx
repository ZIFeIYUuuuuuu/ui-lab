import React, { useState, useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import problem from "./assets/problem.png";
import solution from "./assets/solution.png";
function Dust() {
  const reduce = useReducedMotion(),
    stars = useMemo(
      () =>
        Array.from({ length: 105 }, () => [
          Math.random() * 38,
          Math.random() * 200,
          Math.random() * 1.6,
          Math.random(),
        ]),
      [],
    );
  return (
    <div
      className="absolute left-0 top-1/2 -translate-y-1/2 w-10 h-[200px]"
      style={{ maskImage: "radial-gradient(100px at left,white,transparent)" }}
    >
      {stars.map(([x, y, size, delay], i) => (
        <motion.i
          key={i}
          className="absolute rounded-full bg-indigo-200"
          style={{ left: x, top: y, width: size, height: size }}
          animate={
            reduce ? { opacity: 0.6 } : { opacity: [0, 0.95, 0], x: [0, 4] }
          }
          transition={{ duration: 1.5, delay: -delay * 1.5, repeat: Infinity }}
        />
      ))}
    </div>
  );
}
export default function Compare() {
  const [position, set] = useState(50);
  function move(e) {
    const b = e.currentTarget.getBoundingClientRect();
    set(Math.max(0, Math.min(100, (100 * (e.clientX - b.left)) / b.width)));
  }
  return (
    <div className="p-4 border rounded-3xl bg-neutral-900 border-neutral-800">
      <div
        role="slider"
        tabIndex={0}
        aria-label="Code comparison"
        aria-valuenow={Math.round(position)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight")
            set(
              Math.min(
                100,
                Math.max(0, position + (e.key === "ArrowLeft" ? -5 : 5)),
              ),
            );
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          move(e);
        }}
        onPointerMove={move}
        onPointerLeave={() => set(50)}
        className="relative overflow-hidden cursor-col-resize touch-none select-none size-[500px]"
      >
        {[solution, problem].map((src, i) => (
          <img
            key={src}
            src={src}
            alt={i ? "Code problem" : "Code solution"}
            draggable={false}
            className="absolute inset-0 size-full object-cover object-left-top rounded-2xl"
            style={{
              clipPath: i
                ? "inset(0 " + (100 - position) + "% 0 0)"
                : undefined,
            }}
          />
        ))}
        <div
          className="absolute top-0 h-full w-px bg-linear-to-b from-transparent from-5% via-indigo-500 to-transparent to-95%"
          style={{ left: position + "%" }}
        >
          <div
            className="absolute w-36 h-full bg-linear-to-r from-indigo-400 via-transparent to-transparent opacity-50"
            style={{
              maskImage: "radial-gradient(100px at left,white,transparent)",
            }}
          />
          <div
            className="absolute w-10 top-1/4 h-1/2 bg-linear-to-r from-cyan-400 via-transparent to-transparent"
            style={{
              maskImage: "radial-gradient(50px at left,white,transparent)",
            }}
          />
          <Dust />
          <div className="absolute top-1/2 -translate-y-1/2 -right-2.5 size-5 rounded-md bg-white flex flex-col items-center justify-center gap-[2px]">
            {[1, 2, 3].map((i) => (
              <i key={i} className="size-[2.5px] rounded-full bg-black" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
