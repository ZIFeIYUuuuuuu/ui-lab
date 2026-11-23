import { useRef } from "react";
import styles from "./curated-motion.module.css";

const paths = [
  "M-24 92 C57 53 88 133 155 103 S234 46 344 79",
  "M-24 104 C57 62 90 147 161 113 S238 59 344 88",
  "M-24 116 C57 71 92 161 167 123 S242 72 344 97",
  "M-24 128 C57 80 94 175 173 133 S246 85 344 106",
  "M-24 140 C57 89 96 189 179 143 S250 98 344 115",
  "M-24 152 C57 98 98 203 185 153 S254 111 344 124",
  "M-24 164 C57 107 100 217 191 163 S258 124 344 133",
];

export function ThreadsExample({ animationActive, pointerMotion }: { animationActive: boolean; pointerMotion: boolean }) {
  const layer = useRef<SVGSVGElement>(null);
  return <section className={styles.threadsStage} data-playing={animationActive} onPointerMove={(event) => {
    if (!pointerMotion || !animationActive || event.pointerType === "touch") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (bounds.height) layer.current?.style.setProperty("--current", `${(event.clientY - bounds.top) / bounds.height * 22 - 11}px`);
  }} onPointerLeave={() => layer.current?.style.removeProperty("--current")}>
    <svg ref={layer} viewBox="0 0 320 210" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g>{paths.map((path, index) => <path key={path} d={path} opacity={1 - index * .09} />)}</g>
    </svg>
    <h2>等高线</h2>
  </section>;
}
