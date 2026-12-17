import React, { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
export default function Pin() {
  const [on, set] = useState(false),
    reduce = useReducedMotion();
  return (
    <div className="grid h-full place-items-center">
      <button
        onPointerEnter={() => set(true)}
        onPointerLeave={() => set(false)}
        onFocus={() => set(true)}
        onBlur={() => set(false)}
        className="relative w-96 h-80 cursor-pointer text-left"
      >
        <span
          className="absolute left-1/2 top-1/2 ml-[1.5px] mt-4"
          style={{ perspective: 1000 }}
        >
          <span
            className="absolute p-4 rounded-2xl bg-black border shadow-[0_8px_16px_rgb(0_0_0/0.4)] transition duration-700 motion-reduce:transition-none"
            style={{
              transform:
                "translate(-50%,-50%)" +
                (on && !reduce
                  ? " rotateX(40deg) scale(.8)"
                  : " rotateX(0deg) scale(1)"),
              borderColor: on ? "#fff3" : "#ffffff1a",
            }}
          >
            <span className="flex flex-col p-4 tracking-tight w-80 h-80 text-base">
              <strong className="pb-2 text-slate-100">Aceternity UI</strong>
              <span className="text-slate-500">
                Customizable Tailwind CSS and Framer Motion Components.
              </span>
              <span className="flex-1 rounded-lg mt-4 bg-linear-to-br/srgb from-violet-500 via-purple-500 to-blue-500" />
            </span>
          </span>
        </span>
        <span
          className="absolute inset-0 pointer-events-none transition-opacity duration-500 motion-reduce:transition-none"
          style={{ opacity: +on }}
        >
          <span className="absolute top-0 left-1/2 -translate-x-1/2 rounded-full bg-zinc-950 px-4 py-1 ring-1 ring-white/10 text-xs font-bold text-white">
            /ui.aceternity.com
            <span className="absolute bottom-0 inset-x-[18px] h-px bg-linear-to-r from-transparent via-emerald-400 to-transparent" />
          </span>
          <span
            className="absolute left-1/2 top-1/2 mt-4 ml-[1.5px]"
            style={{ transform: "rotateX(70deg)" }}
          >
            {on &&
              [0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="absolute w-[180px] h-[180px] rounded-full bg-sky-500/8 shadow-[0_8px_16px_rgb(0_0_0/0.4)]"
                  initial={{ x: "-50%", y: "-50%", scale: 0, opacity: 0 }}
                  animate={{
                    x: "-50%",
                    y: "-50%",
                    scale: reduce ? 0.7 : [0, 1],
                    opacity: reduce ? 1 : [0, 1, 0.5, 0],
                  }}
                  transition={{
                    duration: reduce ? 0 : 3,
                    delay: reduce ? 0 : i,
                    repeat: reduce ? 0 : Infinity,
                  }}
                />
              ))}
          </span>
          <span className="absolute right-1/2 bottom-1/2 translate-y-[14px] w-px h-40 bg-linear-to-b from-transparent to-cyan-500 shadow-[0_0_4px_#06b6d4]">
            <span className="absolute bottom-0 size-[2px] rounded-full bg-cyan-300 shadow-[0_0_4px_2px_#0891b2]" />
          </span>
        </span>
      </button>
    </div>
  );
}
