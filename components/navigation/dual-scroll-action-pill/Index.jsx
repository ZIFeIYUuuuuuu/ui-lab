import React, { useState } from "react";
import { motion, MotionConfig } from "motion/react";
import { ArrowUp } from "lucide-react";
function Control() {
  const chapters = ["概览", "排版", "配色", "动效"];
  const [chapter, setChapter] = useState(0);
  const view = React.useRef(null);
  function jump(i) {
    view.current.scrollTo({
      top: i * view.current.clientHeight,
      behavior: "smooth",
    });
  }
  return (
    <section className="grid justify-items-center gap-4">
      <div
        ref={view}
        onScroll={(e) =>
          setChapter(
            Math.round(
              e.currentTarget.scrollTop / e.currentTarget.clientHeight,
            ),
          )
        }
        className="h-14 w-56 snap-y snap-mandatory overflow-y-auto text-center [scrollbar-width:none]"
      >
        {chapters.map((name, i) => (
          <h2
            key={name}
            className="grid h-full snap-start place-items-center text-xl"
          >
            {name}
          </h2>
        ))}
      </div>
      <div className="flex items-center rounded-full border border-[#dadce0] bg-white p-1.5 text-sm text-[#202124]">
        <motion.button
          whileTap={{ scale: 0.94 }}
          aria-label="切换章节"
          onClick={() => jump((chapter + 1) % 4)}
          className="flex items-center gap-2 px-3 py-2"
        >
          {chapters.map((name, i) => (
            <motion.i
              key={name}
              animate={{ width: i === chapter ? 16 : 5 }}
              className={
                "h-[5px] rounded-full " +
                (i === chapter ? "bg-[#1a73e8]" : "bg-[#dadce0]")
              }
            />
          ))}
          <span>{chapter + 1} / 4</span>
        </motion.button>
        <motion.button
          whileTap={{ y: -2 }}
          aria-label="回到顶部"
          onClick={() => jump(0)}
          className="border-l border-[#dadce0] px-3 py-2"
        >
          <ArrowUp size={17} />
        </motion.button>
      </div>
    </section>
  );
}
export default function DualScrollActionPill() {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ type: "spring", stiffness: 380, damping: 31 }}
    >
      <Control />
    </MotionConfig>
  );
}
