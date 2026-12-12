import React, { useId, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { CornerLeftUp, Orbit } from "lucide-react";
import { cn } from "../../_shared/cn.js";

const paragraphs = [
  { text: "此刻的阳光，来自八分钟前的太阳。", note: "阳光每秒走约三十万公里，从太阳到地球平均要走八分多钟。" },
  {
    text: "夜里的星光经过更漫长的旅途才来到眼前。天文学家用光年来描述这段距离。",
    note: "一光年是光在真空中走一年的路程。这个单位量的是距离。",
  },
];

export function EditorialInlineFootnote({ title, paragraphs, expanded, onChange }) {
  const links = useRef([]);
  const id = useId();
  const reduce = useReducedMotion();

  function close() {
    links.current[expanded]?.focus({ preventScroll: true });
    onChange(null);
  }

  return (
    <article
      onKeyDown={(event) => {
        if (event.key === "Escape" && expanded != null) close();
      }}
      className="w-full max-w-[490px] space-y-2 rounded-3xl border border-[#dadce0] bg-white p-4 text-[#202124] sm:space-y-4 sm:p-6"
    >
      <h2 className="flex items-center gap-2 text-[17px] sm:text-xl">
        <Orbit size={20} className="text-[#1a73e8]" aria-hidden />
        {title}
      </h2>
      {paragraphs.map(({ text, note }, i) => {
        const open = i === expanded;
        const noteId = id + i;
        return (
          <div key={i}>
            <p className="text-[15px] leading-6 sm:text-base sm:leading-7">
              {text}
              <button
                type="button"
                ref={(node) => {
                  links.current[i] = node;
                }}
                aria-label={"脚注 " + (i + 1)}
                aria-expanded={open}
                aria-controls={noteId}
                onClick={() => (open ? close() : onChange(i))}
                className={cn(
                  "inline-flex h-5 min-w-7 cursor-pointer items-center justify-center rounded-full align-text-top text-xs tabular-nums focus-visible:outline-[#1a73e8]",
                  open ? "bg-[#1a73e8] text-white" : "bg-[#e8f0fe] text-[#041e49] hover:bg-[#d3e3fd]",
                )}
              >
                [{i + 1}]
              </button>
            </p>
            <motion.aside
              id={noteId}
              aria-label={"注释 " + (i + 1)}
              inert={!open}
              className="overflow-hidden"
              initial={false}
              animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
              transition={{ duration: reduce ? 0 : 0.18, ease: "easeOut" }}
            >
              <div className="mt-2 flex items-center gap-2 rounded-xl bg-[#f8f9fa] px-3 py-2 text-[13px] leading-5 text-[#3c4043] sm:text-sm">
                <p>{note}</p>
                <button
                  type="button"
                  onClick={close}
                  aria-label={"收起脚注 " + (i + 1) + " 并返回原段"}
                  className="flex shrink-0 cursor-pointer items-center gap-0.5 rounded-full px-1 py-1.5 text-xs text-[#0b57d0] hover:bg-[#e8f0fe] focus-visible:outline-[#1a73e8]"
                >
                  <CornerLeftUp size={14} aria-hidden />
                  返回
                </button>
              </div>
            </motion.aside>
          </div>
        );
      })}
    </article>
  );
}

export default function Demo() {
  const [expanded, setExpanded] = useState(null);
  return (
    <EditorialInlineFootnote
      title="仰望星空，也在回望过去"
      paragraphs={paragraphs}
      expanded={expanded}
      onChange={setExpanded}
    />
  );
}
