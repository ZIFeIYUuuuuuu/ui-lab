import React, { useState, useEffect } from "react";
import { motion, MotionConfig } from "motion/react";

const panel =
  "w-full max-w-[460px] rounded-2xl border border-[#dadce0] bg-white p-5 text-[#202124]";
const pill =
  "cursor-pointer rounded-full bg-[#e8f0fe] px-4 py-2 text-sm text-[#041e49] hover:bg-[#d3e3fd] aria-pressed:bg-[#1a73e8] aria-pressed:text-white";
const row = "flex items-center gap-2";

const answers = [
  "让 镜头 沿着 山脊 缓缓 推近， 直到 晨光 填满 画面。",
  "从 山谷 的远景 开始， 让 云层 慢慢 掠过 镜头。",
].map((line) => line.split(" "));
function Preview() {
  const [answer, switchAnswer] = useState(0),
    [count, show] = useState(0);
  const tokens = answers[answer];
  useEffect(() => {
    if (count < tokens.length) {
      const t = setTimeout(() => show(count + 1), 150);
      return () => clearTimeout(t);
    }
  }, [count, tokens]);
  return (
    <section className={panel}>
      <header className="flex items-center gap-2">
        <motion.span
          className="text-2xl text-[#1a73e8]"
          animate={{ scale: [0.88, 1.08, 0.88] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          ✦
        </motion.span>
        Gemini
      </header>
      <p className="my-4 min-h-14 text-xl leading-relaxed">
        {tokens.slice(0, count).map((token, i) => (
          <motion.span
            key={answer + "-" + i}
            initial={{ opacity: 0, filter: "blur(4px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
          >
            {token}
          </motion.span>
        ))}
      </p>
      <div className={row}>
        <button className={pill} onClick={() => show(0)}>
          重播
        </button>
        <button
          className={pill}
          onClick={() => {
            switchAnswer(1 - answer);
            show(0);
          }}
        >
          切换回答
        </button>
      </div>
    </section>
  );
}

export default function GeminiSoftStreamText() {
  return (
    <MotionConfig reducedMotion="user">
      <Preview />
    </MotionConfig>
  );
}
