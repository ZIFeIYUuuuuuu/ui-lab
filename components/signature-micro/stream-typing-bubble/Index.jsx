import React, { useState } from "react";
import { motion } from "motion/react";

export default function StreamTypingBubble() {
  const replies = [
    "先写下一个想法，再一起把它变成作品。",
    "换个角度看看，也许答案就藏在下一步。",
  ];
  const [reply, setReply] = useState(0);
  const [run, replay] = useState(0);
  return (
    <section className="w-full max-w-sm">
      <p
        key={run + "-" + reply}
        aria-label={replies[reply]}
        className="rounded-2xl rounded-bl-sm border border-[#dadce0] bg-white p-5 text-lg leading-8"
      >
        {Array.from(replies[reply], (letter, i) => (
          <motion.span
            key={i}
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: "auto" }}
            transition={{ delay: i * 0.065, duration: 0.12 }}
            className="inline-block overflow-hidden align-bottom whitespace-nowrap"
          >
            {letter}
          </motion.span>
        ))}
        <span className="ml-1 inline-block h-5 w-px bg-[#1a73e8] align-middle" />
      </p>
      <div className="mt-3 flex gap-4 text-sm text-[#1a73e8]">
        <button onClick={() => replay(run + 1)}>重播</button>
        <button onClick={() => setReply(1 - reply)}>切换回复</button>
      </div>
    </section>
  );
}
