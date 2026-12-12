import React, { useEffect, useId, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { BookOpen, X } from "lucide-react";
import { cn } from "../../_shared/cn.js";

function LightPath({ bend }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className="size-14 shrink-0 rounded-xl bg-[#f8f9fa]">
      <path d="M0 32H64V64H0Z" fill="#d3e3fd" />
      <path d="M32 2V62" stroke="#9aa0a6" strokeDasharray="3 3" />
      <path d="M0 32H64" stroke="#669df6" />
      <path
        d={bend ? "M6 6L32 32L46 60m-7-3 7 3 2-7" : "M6 6L32 32L58 6m-7 0h7v7"}
        fill="none"
        stroke="#1a73e8"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const passage = [
  "光照到水面，一部分发生",
  { term: "反射", definition: "光碰到水面又弹回空气里，所以你能看见自己的倒影。", diagram: <LightPath /> },
  "，映出天空。另一部分穿进水里，发生",
  {
    term: "折射",
    definition: "光斜着从空气进入水里，方向会改变，水中的吸管看起来就像弯了。",
    diagram: <LightPath bend />,
  },
  "，池底看起来就比实际更浅。",
];

export function EditorialGlossaryCard({ title, content, active, onChange }) {
  const card = useRef(null);
  const trigger = useRef(null);
  const pinned = useRef(false);
  const id = useId();
  const reduce = useReducedMotion();
  const entry = content.find((part) => part.term === active);

  function dismiss(restoreFocus) {
    pinned.current = false;
    onChange(null);
    if (restoreFocus) trigger.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (!entry) return;
    function escape(event) {
      if (event.key === "Escape") dismiss(true);
    }
    function outside(event) {
      if (!card.current.contains(event.target)) dismiss(false);
    }
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside);
    };
  }, [entry, onChange]);

  return (
    <article
      ref={card}
      onPointerLeave={() => {
        if (entry && !pinned.current) dismiss(false);
      }}
      onBlur={(event) => {
        if (entry && !event.currentTarget.contains(event.relatedTarget)) dismiss(false);
      }}
      className="w-full max-w-[470px] rounded-3xl border border-[#dadce0] bg-white p-4 text-[#202124] sm:p-6"
    >
      <h2 className="mb-2 flex items-center gap-2 text-[17px] sm:text-xl">
        <BookOpen className="text-[#1a73e8]" size={19} aria-hidden />
        {title}
      </h2>
      <p className="text-[15px] leading-[26px] sm:text-base sm:leading-7">
        {content.map((part) =>
          typeof part === "string" ? (
            part
          ) : (
            <button
              type="button"
              key={part.term}
              aria-expanded={active === part.term}
              aria-controls={active === part.term ? id : undefined}
              className={cn(
                "cursor-help rounded-sm text-[#0b57d0] underline decoration-[#1a73e8] decoration-dashed decoration-1 underline-offset-4 focus-visible:outline-[#1a73e8]",
                active === part.term && "bg-[#e8f0fe]",
              )}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse" && !pinned.current) {
                  trigger.current = event.currentTarget;
                  onChange(part.term);
                }
              }}
              onClick={(event) => {
                if (active === part.term && pinned.current) return dismiss(true);
                trigger.current = event.currentTarget;
                pinned.current = true;
                onChange(part.term);
              }}
            >
              {part.term}
            </button>
          ),
        )}
      </p>
      {!entry && (
        <svg
          viewBox="0 0 280 78"
          aria-hidden
          className="mt-3 h-[78px] w-full rounded-2xl bg-[#f8f9fa] sm:h-[82px]"
        >
          <circle cx="56" cy="15" r="10" fill="#d3e3fd" />
          <path d="M-100 38H380V78H-100Z" fill="#e8f0fe" />
          <path d="M-100 38H380" stroke="#a8c7fa" />
          <path d="M140 3V74" stroke="#9aa0a6" strokeDasharray="3 3" />
          <path
            d="M56 15L140 38L224 15m-8-3 8 3-5 7M140 38L174 69m-8-1 8 1-2-8"
            stroke="#1a73e8"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      )}
      {entry && (
        <motion.aside
          key={active}
          id={id}
          aria-label={active + "释义"}
          aria-live="polite"
          initial={reduce ? false : { opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15 }}
          className="mt-3 flex min-h-[78px] items-center gap-2 rounded-2xl border border-[#dadce0] bg-white p-2 sm:gap-3 sm:p-3"
        >
          {entry.diagram}
          <p className="text-[13px] leading-5 text-[#3c4043] sm:text-sm">
            <strong className="mr-2 font-medium text-[#041e49]">{entry.term}</strong>
            {entry.definition}
          </p>
          <button
            type="button"
            aria-label="收起释义"
            onClick={() => dismiss(true)}
            className="cursor-pointer self-start rounded-full p-1.5 text-[#5f6368] hover:bg-[#e8f0fe] focus-visible:outline-[#1a73e8]"
          >
            <X size={16} aria-hidden />
          </button>
        </motion.aside>
      )}
    </article>
  );
}

export default function Demo() {
  const [active, setActive] = useState(null);
  return (
    <EditorialGlossaryCard title="水面上的两条光路" content={passage} active={active} onChange={setActive} />
  );
}
