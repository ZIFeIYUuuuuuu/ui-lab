import React, { useState } from "react";
import { motion, MotionConfig } from "motion/react";

const panel =
  "w-full max-w-[460px] rounded-2xl border border-[#dadce0] bg-white p-5 text-[#202124]";
const pill =
  "cursor-pointer rounded-full bg-[#e8f0fe] px-4 py-2 text-sm text-[#041e49] hover:bg-[#d3e3fd] aria-pressed:bg-[#1a73e8] aria-pressed:text-white";

function Preview() {
  const [phase, next] = useState(0),
    [open, expand] = useState(false);
  return (
    <section className={panel}>
      <div className="flex items-center gap-5">
        <div className="relative grid size-16 place-items-center text-3xl text-[#1a73e8]">
          <motion.i
            className="absolute inset-0 border-2 border-[#a8c7fa] border-t-[#8076ba]"
            animate={{
              rotate: phase === 2 ? 0 : 360,
              borderRadius: ["45% 55%", "55% 45%"],
            }}
            transition={{
              duration: phase === 1 ? 1.4 : 3,
              repeat: phase === 2 ? 0 : Infinity,
            }}
          />
          ✦
        </div>
        <div>
          <button className={pill} onClick={() => next((phase + 1) % 3)}>
            {["构思中", "检索中", "已就绪"][phase]} ↻
          </button>
          <button
            className="block px-2 pt-2 text-sm text-[#1a73e8]"
            aria-expanded={open}
            onClick={() => expand(!open)}
          >
            {open ? "收起" : "展开"}思考要点
          </button>
        </div>
      </div>
      {open && (
        <motion.ul
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-3 list-inside list-disc border-t border-[#dadce0] pt-2 text-sm leading-6"
        >
          <li>提取镜头主题</li>
          <li>整理参考分镜</li>
          <li>确认画面顺序</li>
        </motion.ul>
      )}
    </section>
  );
}

export default function GeminiSparkleThinkRing() {
  return (
    <MotionConfig reducedMotion="user">
      <Preview />
    </MotionConfig>
  );
}
