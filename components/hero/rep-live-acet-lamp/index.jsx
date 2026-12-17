import React from "react";
import { motion, useReducedMotion } from "motion/react";
export default function Lamp() {
  const reduced = useReducedMotion();
  const grow = (a, b) => ({
    initial: reduced ? false : a,
    whileInView: b,
    viewport: { once: true },
    transition: {
      delay: reduced ? 0 : 0.3,
      duration: reduced ? 0 : 0.8,
      ease: "easeInOut",
    },
  });
  return (
    <section className="relative h-full overflow-hidden bg-slate-950">
      <div className="absolute top-[284px] w-full flex items-center justify-center scale-y-125 isolate">
        {[true, false].map((left) => (
          <motion.div
            key={String(left)}
            {...grow({ width: 240, opacity: 0.5 }, { width: 480, opacity: 1 })}
            className="absolute h-56"
            style={{
              [left ? "right" : "left"]: "50%",
              background: left
                ? "conic-gradient(from 70deg at center top,#06b6d414,transparent 50%,transparent)"
                : "conic-gradient(from 290deg at center top,transparent,transparent 50%,#06b6d414)",
              maskImage: "linear-gradient(white,transparent)",
            }}
          />
        ))}
        <div className="absolute top-0 w-full h-48 translate-y-12 scale-x-150 bg-slate-950 blur-2xl" />
        <div className="absolute top-0 z-50 w-full h-48 opacity-10 backdrop-blur-md" />
        <div className="absolute z-50 h-36 w-[448px] -translate-y-1/2 rounded-full bg-cyan-500 opacity-50 blur-3xl" />
        <motion.div
          {...grow({ width: 128 }, { width: 256 })}
          className="absolute z-30 h-36 -translate-y-24 rounded-full bg-cyan-400 blur-2xl"
        />
        <motion.div
          {...grow({ width: 240 }, { width: 480 })}
          className="absolute z-50 h-0.5 -translate-y-28 bg-cyan-400"
        />
        <div className="absolute z-40 h-44 w-full -translate-y-[200px] bg-slate-950" />
      </div>
      <motion.h1
        {...grow({ opacity: 0.5, y: 100 }, { opacity: 1, y: 0 })}
        className="absolute top-[352px] inset-x-0 mx-auto w-fit py-4 bg-linear-to-br/srgb from-slate-300 to-slate-500 bg-clip-text text-transparent text-center scale-x-[1.04] text-7xl font-medium tracking-tight"
        style={{ WebkitTextStroke: "1px" }}
      >
        Build lamps
        <br />
        the right way
      </motion.h1>
    </section>
  );
}
