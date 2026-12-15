import React, { useState, useEffect } from "react";
import { useReducedMotion } from "motion/react";
import { RotateCcw, RefreshCw } from "lucide-react";
const replies = [
  "先写下一个想法，再一起把它变成作品。试着用一句话，描述你最想让读者记住的画面。",
  "换个角度看看，也许答案就藏在下一步。假如今天只有十分钟，你会先做哪件事？",
];
const action =
  "flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-slate-600 transition-colors hover:bg-gray-200 hover:text-gray-900";
export default function StreamTypingBubble() {
  const [reply, setReply] = useState(0),
    [length, setLength] = useState(0),
    [run, restart] = useState(0);
  const reduce = useReducedMotion(),
    text = replies[reply],
    done = reduce || length >= text.length;
  useEffect(() => {
    if (reduce) return;
    const start = performance.now();
    const timer = setInterval(() => {
      const i = Math.floor((performance.now() - start) / 58);
      setLength(i);
      if (i >= text.length) clearInterval(timer);
    }, 58);
    return () => clearInterval(timer);
  }, [run, text, reduce]);
  function replay(index) {
    setReply(index);
    setLength(0);
    restart((n) => n + 1);
  }
  return (
    <section className="w-full max-w-[452px] overflow-hidden rounded-[20px] border border-gray-200 bg-white shadow-[0_2px_4px_#17223b06,0_10px_28px_#17223b09]">
      <header className="flex items-center gap-2 px-5 pt-4 text-sm font-semibold">
        <span
          className={
            "size-2 rounded-full " +
            (done ? "bg-emerald-500" : "bg-blue-500 motion-safe:animate-pulse")
          }
        />
        AI 助手
        <span
          role="status"
          className="ml-auto text-xs font-normal text-slate-500"
        >
          {done ? "生成完成" : "正在生成"}
        </span>
      </header>
      <p className="mx-5 my-4 min-h-14 text-[15px] leading-7 text-slate-800">
        {done ? text : text.slice(0, length)}
        {!done && (
          <span className="inline-block h-4 w-0.5 translate-y-0.5 rounded bg-blue-500 motion-safe:animate-pulse" />
        )}
      </p>
      <footer className="flex gap-1 border-t border-gray-100 bg-gray-50 px-2 py-2">
        <button className={action} onClick={() => replay(reply)}>
          <RotateCcw size={14} />
          重播
        </button>
        <button className={action} onClick={() => replay(1 - reply)}>
          <RefreshCw size={14} />
          切换示例
        </button>
      </footer>
    </section>
  );
}
