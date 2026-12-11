import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
const pill =
  "rounded-full border border-[#dadce0] bg-white px-3 py-1.5 text-sm aria-pressed:bg-[#e8f0fe]";

export default function StickyScrollytellingCard() {
  const [step, setStep] = useState(0);
  const last = useRef(-Infinity);
  return (
    <main
      className="flex items-center w-full max-w-lg gap-4"
      onWheel={(e) => {
        if (e.deltaY && performance.now() - last.current > 400) {
          last.current = performance.now();
          setStep((s) => Math.max(0, Math.min(2, s + Math.sign(e.deltaY))));
        }
      }}
    >
      <div className="flex flex-col flex-1 gap-2">
        {["精准对焦", "层次分明", "协同同步"].map((name, i) => (
          <button
            className={pill + " text-left"}
            aria-pressed={step === i}
            key={name}
            onClick={() => setStep(i)}
          >
            <small>0{i + 1}</small>　{name}
          </button>
        ))}
      </div>
      <div className="relative w-[52%] h-44 rounded-2xl border border-[#dadce0] bg-white overflow-hidden">
        <AnimatePresence initial={false}>
          {[step].map((i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute inset-0 grid place-items-center"
            >
              <svg
                viewBox="0 0 140 100"
                width="80%"
                fill="none"
                stroke="#1a73e8"
                strokeWidth="3"
              >
                {i === 0 ? (
                  [32, 21, 6].map((r) => (
                    <circle key={r} cx="70" cy="50" r={r} />
                  ))
                ) : i === 1 ? (
                  [0, 12, 24].map((y) => (
                    <path
                      key={y}
                      transform={`translate(0 ${y})`}
                      fill="#e8f0fe"
                      d="M25 38 70 17 115 38 70 59Z"
                    />
                  ))
                ) : (
                  <>
                    <path d="M30 68 70 28 110 68Z" />
                    {[
                      [30, 68],
                      [70, 28],
                      [110, 68],
                    ].map(([x, y]) => (
                      <circle key={x} cx={x} cy={y} r="9" fill="#d3e3fd" />
                    ))}
                  </>
                )}
              </svg>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </main>
  );
}
