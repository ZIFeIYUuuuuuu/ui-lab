import React, { useId, useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { List, Moon, PanelRightClose } from "lucide-react";
import { cn } from "../../_shared/cn.js";

const moonPhases = [
  {
    title: "借来的光",
    text: "把一只白球举到台灯旁。只要灯还亮着，球就有半面被照亮。换个位置观察，亮面可能像一只碗，也可能像一枚硬币。月球也是这样。我们在夜里看见的月光，其实是月球表面反射的阳光。",
  },
  {
    title: "一弯新月",
    text: "月球绕地球运行，走到接近太阳的方向时，朝向我们的多半是暗面。几天以后，日落时抬头望向西边，细细的亮边又出现了。随着月球在轨道上前行，我们逐渐看见更多被太阳照亮的部分。",
  },
  {
    title: "满月之夜",
    text: "当月球走到天空中与太阳相对的方向，我们几乎能看见整个亮面。此时太阳刚从西边落下，圆月便从东边升起。月球轨道略有倾斜，所以满月通常会从地球影子的上方或下方经过。只有三者恰好排成一线，月球进入地球的影子时，才会发生月食。",
  },
];

export function EditorialStickyTOC({ title, chapters, collapsed, onCollapsedChange, onChapterChange }) {
  const reader = useRef(null);
  const toggle = useRef(null);
  const position = useRef({ index: 0, fraction: 0 });
  const [current, setCurrent] = useState(0);
  const reduce = useReducedMotion();
  const id = useId();

  function track() {
    const el = reader.current;
    const index = Array.from(el.children).findLastIndex((node) => node.offsetTop <= el.scrollTop + 1);
    if (index < 0) return;
    const section = el.children[index];
    const fraction = Math.max(0, el.scrollTop - section.offsetTop) / section.offsetHeight;
    if (index !== position.current.index) {
      setCurrent(index);
      onChapterChange?.(index);
    }
    position.current = { index, fraction };
  }

  // Keep the same passage in view when expanding the text column.
  useLayoutEffect(() => {
    const el = reader.current;
    const { index, fraction } = position.current;
    const section = el.children[index] ?? el.firstElementChild;
    if (section) el.scrollTop = section.offsetTop + section.offsetHeight * fraction;
    track();
  }, [collapsed, chapters]);

  function jump(index) {
    const el = reader.current;
    el.scrollTo({ top: el.children[index].offsetTop, behavior: reduce ? "instant" : "smooth" });
  }

  return (
    <section
      className="grid h-[min(380px,calc(100dvh-36px))] w-full max-w-[590px] grid-rows-[auto_1fr] gap-3 rounded-3xl border border-[#dadce0] bg-white p-4 text-[#202124] sm:gap-5 sm:p-6"
      onKeyDown={(event) => {
        if (event.key === "Escape" && !collapsed) {
          onCollapsedChange(true);
          toggle.current.focus();
        }
      }}
    >
      <header className="flex items-center gap-2">
        <Moon size={19} className="text-[#1a73e8]" aria-hidden />
        <h2 className="flex-1 text-[17px] sm:text-xl">{title}</h2>
        <button
          type="button"
          ref={toggle}
          aria-label={collapsed ? "展开目录" : "折叠目录"}
          aria-expanded={!collapsed}
          aria-controls={id}
          onClick={() => onCollapsedChange(!collapsed)}
          className="flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-[#e8f0fe] px-3 text-xs tabular-nums text-[#041e49] hover:bg-[#d3e3fd] focus-visible:outline-[#1a73e8]"
        >
          {collapsed ? (
            <>
              <List size={15} aria-hidden />
              {current + 1} / {chapters.length}
            </>
          ) : (
            <>
              <PanelRightClose size={15} aria-hidden />
              目录
            </>
          )}
        </button>
      </header>
      <div className="flex min-h-0 gap-3 sm:gap-6">
        <article
          ref={reader}
          tabIndex={0}
          aria-label={title}
          onScroll={track}
          className="relative min-w-0 flex-1 overflow-y-auto overscroll-contain pr-1 text-sm leading-6 [scrollbar-width:thin] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a73e8] sm:text-base sm:leading-7"
        >
          {chapters.map(({ title, text }, i) => (
            <section key={title} id={id + i} className="pb-5 last:min-h-full last:pb-0">
              <h3 className="mb-1.5 flex items-center gap-2 font-medium">
                <span className="text-xs text-[#1a73e8]">{String(i + 1).padStart(2, "0")}</span>
                {title}
              </h3>
              <p className="text-[#3c4043]">{text}</p>
            </section>
          ))}
        </article>
        <nav id={id} hidden={collapsed} aria-label="章节目录" className="my-auto border-l border-[#dadce0]">
          {chapters.map(({ title }, i) => (
            <button
              key={title}
              type="button"
              aria-controls={id + i}
              aria-current={current === i ? "location" : undefined}
              onClick={() => jump(i)}
              className={cn(
                "relative block cursor-pointer rounded-r-lg py-2 pr-1 pl-3 text-[13px] text-[#5f6368] hover:bg-[#f8f9fa] focus-visible:outline-[#1a73e8] sm:py-3 sm:pr-3 sm:pl-5 sm:text-sm",
                current === i && "text-[#0b57d0]",
              )}
            >
              {current === i && (
                <motion.span
                  layoutId={reduce ? undefined : id + "-rail"}
                  transition={{ type: "spring", stiffness: 420, damping: 35 }}
                  className="absolute inset-y-1.5 -left-0.5 w-[3px] rounded-full bg-[#1a73e8]"
                />
              )}
              {title}
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}

export default function Demo() {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <EditorialStickyTOC
      title="月亮为何有圆缺？"
      chapters={moonPhases}
      collapsed={collapsed}
      onCollapsedChange={setCollapsed}
    />
  );
}
