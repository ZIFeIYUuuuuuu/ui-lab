import React, { useState, useEffect } from "react";
import { motion, MotionConfig } from "motion/react";

const panel =
  "w-full max-w-[460px] rounded-2xl border border-[#dadce0] bg-white p-5 text-[#202124]";
const pill =
  "cursor-pointer rounded-full bg-[#e8f0fe] px-4 py-2 text-sm text-[#041e49] hover:bg-[#d3e3fd] aria-pressed:bg-[#1a73e8] aria-pressed:text-white";

function Landscape({ frame = 0 }) {
  return (
    <svg
      viewBox="0 0 120 74"
      aria-hidden="true"
      className="block w-full rounded-lg bg-[#e8f0fe]"
    >
      <circle cx={25 + frame * 13} cy="18" r="8" fill="white" />
      <path d={`M0 62 L${30 + frame * 6} 22 L95 74 H0Z`} fill="#a8c7fa" />
      <path d={`M0 74 Q${70 - frame * 9} 18 120 44 V74Z`} fill="#1a73e8" />
    </svg>
  );
}

function Preview() {
  const [count, setCount] = useState(0),
    [selected, select] = useState(null);
  useEffect(() => {
    if (count < 5) {
      const t = setTimeout(() => setCount(count + 1), 550);
      return () => clearTimeout(t);
    }
  }, [count]);
  return (
    <section className={panel}>
      <header className="flex justify-between">
        <h2>分镜渲染</h2>
        <small>
          {count === 5
            ? "已完成"
            : `预计剩余 ${Math.ceil((5 - count) * 0.55)} 秒`}
        </small>
      </header>
      <div className="my-3 rounded-lg bg-[#041e49] p-2">
        {[0, 1].map((edge) => (
          <React.Fragment key={edge}>
            <div className="flex justify-between">
              {Array.from({ length: 20 }, (_, i) => (
                <i key={i} className="h-1 w-2 rounded-sm bg-white" />
              ))}
            </div>
            {!edge && (
              <div className="my-2 flex gap-1">
                {[0, 1, 2, 3, 4].map((i) => (
                  <motion.button
                    key={i}
                    aria-label={`第 ${i + 1} 帧`}
                    disabled={count < 5}
                    aria-pressed={selected === i}
                    className="min-w-0 flex-1 overflow-hidden rounded-lg aria-pressed:ring-2 aria-pressed:ring-white"
                    animate={{
                      opacity: i < count ? 1 : 0.4,
                      filter: i < count ? "blur(0px)" : "blur(3px)",
                    }}
                    onClick={() => select(i)}
                  >
                    <Landscape frame={i} />
                  </motion.button>
                ))}
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
      <button
        className={pill}
        onClick={() => {
          setCount(0);
          select(null);
        }}
      >
        重播渲染
      </button>
    </section>
  );
}

export default function AIFilmstripRenderBar() {
  return (
    <MotionConfig reducedMotion="user">
      <Preview />
    </MotionConfig>
  );
}
