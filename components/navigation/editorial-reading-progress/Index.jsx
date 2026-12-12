import React, { useEffectEvent, useId, useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, Clock3, Droplets } from "lucide-react";
import { cn } from "../../_shared/cn.js";

const waterCycle = [
  {
    title: "蒸发",
    heading: "消失的雨水去了哪里？",
    text: "雨后，操场上的水洼越来越小。即使离沸腾还差得远，液面上的水分子也能挣脱周围的伙伴，变成看不见的水蒸气，混进空气里。阳光晒热了地面，蒸发就更快了。风又把水面上潮湿的空气带走，让更多水分子有机会离开水洼。海洋、湖泊甚至一件刚洗过的衬衫，都在向空气输送水分。",
  },
  {
    title: "凝结",
    heading: "水蒸气为什么又能看见了？",
    text: "空气带着水蒸气向高处移动。越往上，气压越低，这团空气便会膨胀、降温。当温度降到一定程度，水蒸气开始在空气中的微小颗粒上凝结，形成悬浮的小水滴。成群的小水滴把阳光散射到各个方向，于是我们从地面看到了白云。冬天对着冷玻璃哈一口气，也能看到一层细小的水滴。",
  },
  {
    title: "降水",
    heading: "云里的水滴怎样回到地面？",
    text: "云里的小水滴很轻，一股上升的气流就能托住它们。在暖云里，稍大的水滴下落得快，沿途追上小水滴，碰在一起，合成更大的水滴。等到气流托不住它们，雨就落了下来。落到树叶上的水可能很快又回到空气中，落在泥土上的水会渗入地下，还有些水沿着山坡流进小溪、河流，最后汇入海洋。要是你沿着河岸走，可能会看到一条小支流藏进沙地，过了一段又从石缝中流出来。地表水和地下水会这样不断交换。即便在没有下雨的日子里，地下水也能补给河流。下一次太阳照在水面上，水分子又将开始新的旅程。",
  },
];

export function EditorialReadingProgress({ chapters, charsPerMinute = 200, onProgress }) {
  const reader = useRef(null);
  const [parts, setParts] = useState(() => chapters.map(() => 0));
  const reduce = useReducedMotion();
  const id = useId();
  const reportProgress = useEffectEvent((fractions) => onProgress?.(fractions));
  const current = Math.min(parts.filter((value) => value === 1).length, chapters.length - 1);
  const remaining = chapters.reduce((sum, chapter, i) => sum + chapter.text.length * (1 - (parts[i] ?? 0)), 0);
  const minutes = Math.ceil(remaining / charsPerMinute);

  useLayoutEffect(() => {
    const el = reader.current;
    function measure() {
      const end = el.scrollHeight - el.clientHeight;
      const fractions = Array.from(el.children, (node) => {
        const start = node.offsetTop;
        const stop = node.nextElementSibling?.offsetTop ?? end;
        if (el.scrollTop >= end - 1 || el.scrollTop >= stop) return 1;
        return Math.max(0, (el.scrollTop - start) / (stop - start));
      });
      setParts(fractions);
      reportProgress(fractions);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    for (const node of el.children) observer.observe(node);
    el.addEventListener("scroll", measure);
    measure();
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", measure);
    };
  }, [chapters]);

  function jump(index) {
    const el = reader.current;
    el.scrollTo({ top: el.children[index].offsetTop, behavior: reduce ? "instant" : "smooth" });
  }

  return (
    <section className="grid h-[min(378px,calc(100dvh-36px))] w-full max-w-[540px] grid-rows-[auto_1fr_auto] gap-3 rounded-3xl border border-[#dadce0] bg-white p-4 text-[#202124] sm:gap-5 sm:p-6">
      <nav aria-label="章节进度" className="flex gap-2">
        {chapters.map(({ title }, i) => (
          <button
            type="button"
            key={title}
            aria-controls={id + i}
            aria-current={i === current ? "location" : undefined}
            className={cn(
              "flex flex-1 cursor-pointer flex-col gap-1.5 rounded text-xs text-[#5f6368] hover:text-[#0b57d0] focus-visible:outline-offset-2 focus-visible:outline-[#1a73e8] sm:text-sm",
              i === current && "font-medium text-[#0b57d0]",
            )}
            onClick={() => jump(i)}
          >
            <span>
              0{i + 1}　{title}
            </span>
            <span className={cn("h-1 w-full rounded-full bg-[#e8eaed]", i === current && "bg-[#d3e3fd]")}>
              <motion.span
                className="block h-full origin-left rounded-full bg-[#1a73e8]"
                style={{ scaleX: parts[i] ?? 0 }}
              />
            </span>
          </button>
        ))}
      </nav>
      <article
        ref={reader}
        aria-label="水循环"
        tabIndex={0}
        className="relative min-h-0 overflow-y-auto overscroll-contain pr-2 [scrollbar-width:thin] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a73e8]"
      >
        {chapters.map(({ title, heading, text }, i) => (
          <section key={title} id={id + i} className="pb-5 last:pb-0">
            <h2 className="mb-1.5 text-[17px] sm:text-xl">{heading}</h2>
            <p className="text-[15px] leading-6 text-[#3c4043] sm:text-base sm:leading-7">{text}</p>
          </section>
        ))}
      </article>
      <footer className="flex items-center justify-between text-xs">
        <span className="flex items-center gap-1.5 text-[#5f6368]">
          <Droplets size={15} aria-hidden />
          水循环 · 第 {current + 1} 节
        </span>
        <output className="rounded-full bg-[#e8f0fe] px-3 py-1.5 text-[#041e49]">
          <motion.span
            key={minutes}
            initial={reduce ? false : { y: 3, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="flex items-center gap-1.5"
          >
            {minutes ? (
              <>
                <Clock3 size={14} aria-hidden />
                还需约 {minutes} 分钟
              </>
            ) : (
              <>
                <Check size={14} aria-hidden />
                已读完
              </>
            )}
          </motion.span>
        </output>
      </footer>
    </section>
  );
}

export default function Demo() {
  return <EditorialReadingProgress chapters={waterCycle} />;
}
