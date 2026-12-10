import React, { useState } from "react";
import { motion, MotionConfig } from "motion/react";

function Control() {
  const [step, setStep] = useState(0);
  return (
    <section className="grid justify-items-center gap-7">
      <div className="relative flex w-64 justify-between">
        <div className="absolute inset-x-4 top-4 h-0.5 bg-[#dadce0]">
          <motion.div
            className="h-full origin-left bg-[#1a73e8]"
            animate={{ scaleX: step / 3 }}
          />
        </div>
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            aria-current={i === step ? "step" : undefined}
            className={
              "relative grid size-8 place-items-center rounded-full border text-sm " +
              (i <= step
                ? "border-transparent bg-[#1a73e8] text-white"
                : "border-[#dadce0] bg-white")
            }
          >
            <motion.span
              key={i < step ? "done" : "number"}
              initial={{ scale: 0.65 }}
              animate={{ scale: 1 }}
            >
              {i < step ? "✓" : i + 1}
            </motion.span>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <button
          disabled={!step}
          onClick={() => setStep(step - 1)}
          className="rounded-full border border-[#dadce0] bg-white px-4 py-2 disabled:opacity-40"
        >
          上一步
        </button>
        <button
          disabled={step === 3}
          onClick={() => setStep(step + 1)}
          className="rounded-full bg-[#1a73e8] px-4 py-2 text-white disabled:opacity-40"
        >
          下一步
        </button>
      </div>
    </section>
  );
}
export default function SpringStepProgress() {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ type: "spring", stiffness: 380, damping: 31 }}
    >
      <Control />
    </MotionConfig>
  );
}
