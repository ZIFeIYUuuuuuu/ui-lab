import React, { useState, useLayoutEffect, useRef } from "react";
import { ArrowUp, Check, List, PenLine } from "lucide-react";
const prompts = [
  [
    "整理要点",
    List,
    "请把这段会议记录整理成三部分：\n1. 关键结论\n2. 待办事项\n3. 需要确认的问题",
  ],
  [
    "润色文案",
    PenLine,
    "请帮我润色下面的产品介绍。\n保留原意，用简短、自然的句子表达。\n",
  ],
];
export default function AutoGrowChatPill() {
  const [value, setValue] = useState(""),
    [sent, receipt] = useState(false);
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    el.style.height = "0px";
    el.style.height = Math.min(120, el.scrollHeight) + "px";
  }, [value]);
  function edit(text) {
    setValue(text);
    receipt(false);
  }
  function send() {
    if (!value.trim()) return;
    setValue("");
    receipt(true);
    ref.current.focus();
  }
  return (
    <section className="w-full max-w-[448px] rounded-[22px] border border-gray-200 bg-white p-4 shadow-[0_2px_4px_#17223b08,0_10px_28px_#17223b0c] transition-colors focus-within:border-[#1a73e8]">
      <textarea
        ref={ref}
        rows={1}
        aria-label="消息"
        placeholder="输入消息…"
        className="block w-full resize-none px-1 text-[15px] leading-6 outline-none placeholder:text-slate-500"
        value={value}
        onChange={(e) => edit(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            send();
          }
        }}
      />
      <div className="mt-5 flex items-center gap-2">
        {prompts.map(([label, Icon, text]) => (
          <button
            key={label}
            className="flex cursor-pointer items-center gap-1.5 rounded-full bg-gray-100 px-3 py-2 text-xs text-slate-600 transition hover:bg-blue-50 hover:text-blue-700"
            onClick={() => {
              edit(text);
              ref.current.focus();
            }}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
        <span
          role="status"
          className="ml-auto text-xs text-slate-500 tabular-nums"
        >
          {sent ? "已发送" : Array.from(value).length + " 字"}
        </span>
        <button
          aria-label="发送"
          disabled={!value.trim()}
          onClick={send}
          className="grid size-9 cursor-pointer place-items-center rounded-full bg-[#1a73e8] text-white transition hover:bg-blue-700 active:scale-95 disabled:cursor-default disabled:bg-gray-100 disabled:text-gray-400"
        >
          {sent ? <Check size={17} color="#14805a" /> : <ArrowUp size={19} />}
        </button>
      </div>
    </section>
  );
}
