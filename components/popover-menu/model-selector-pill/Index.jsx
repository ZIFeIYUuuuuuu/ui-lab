import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Sparkles, Check, ChevronDown, ArrowUp } from "lucide-react";
const models = [
  ["Flash 2.5", "快速响应"],
  ["Pro 2.5", "深度推理"],
  ["Flash Lite", "轻量任务"],
];
export default function ModelSelector() {
  const [selected, select] = useState(0),
    [open, toggle] = useState(false);
  const anchor = useRef(null),
    trigger = useRef(null),
    reduce = useReducedMotion();
  useEffect(() => {
    if (!open) return;
    function outside(e) {
      if (!anchor.current.contains(e.target)) toggle(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  function close() {
    toggle(false);
    trigger.current.focus();
  }
  return (
    <section className="w-full max-w-[440px] rounded-[22px] border border-gray-200 bg-white p-4 shadow-[0_2px_4px_#17223b06,0_10px_28px_#17223b09]">
      <p className="px-1 pt-1 pb-8 text-[15px] text-slate-500">
        今天想聊些什么？
      </p>
      <div className="flex items-center justify-between">
        <div
          className="relative"
          ref={anchor}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) toggle(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") close();
          }}
        >
          <button
            ref={trigger}
            aria-expanded={open}
            onClick={() => toggle(!open)}
            className="flex cursor-pointer items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3.5 py-2 text-sm font-semibold text-blue-800 shadow-sm transition hover:bg-blue-100 active:scale-95"
          >
            <Sparkles size={16} />
            {models[selected][0]}
            <ChevronDown size={15} className={open ? "rotate-180" : ""} />
          </button>
          {open && (
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.15 }}
              className="absolute bottom-full left-0 mb-2 w-[235px] rounded-2xl border border-gray-200 bg-white p-1.5 shadow-lg"
            >
              {models.map(([name, label], i) => (
                <button
                  key={name}
                  aria-pressed={selected === i}
                  onClick={() => {
                    select(i);
                    close();
                  }}
                  className="flex h-9 w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 text-sm hover:bg-gray-100 aria-pressed:bg-blue-50 aria-pressed:text-blue-800"
                >
                  <strong>{name}</strong>
                  <small className="rounded-md bg-slate-100 px-1.5 text-slate-600">
                    {label}
                  </small>
                  {selected === i && <Check className="ml-auto" size={16} />}
                </button>
              ))}
            </motion.div>
          )}
        </div>
        <span
          aria-hidden
          className="grid size-8 place-items-center rounded-full bg-gray-100 text-gray-400"
        >
          <ArrowUp size={17} />
        </span>
      </div>
    </section>
  );
}
