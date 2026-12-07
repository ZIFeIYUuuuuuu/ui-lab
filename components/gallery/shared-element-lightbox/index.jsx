import React, { useId, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  LayoutGroup,
} from "motion/react";
import "./styles.css";
const works = [
  ["拱廊", "Arcade", "重复的拱券在轴线上逐层收窄。"],
  ["折板", "Fold", "明暗交替的立面沿斜线折叠。"],
  ["天井", "Oculus", "同心轮廓围合出一束顶部采光。"],
];
function Plate({ i, reduced }) {
  return (
    <motion.div
      layoutId={"plate-" + i}
      className={"folio-art art-" + i}
      transition={
        reduced
          ? { duration: 0 }
          : { type: "spring", stiffness: 340, damping: 34 }
      }
    >
      <svg
        viewBox="0 0 200 170"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {Array.from({ length: 17 }, (_, n) => {
          const fill = n % 2 ? "#30302e" : "#cac6be";
          if (i === 0)
            return (
              <rect
                key={n}
                x={-22 + n * 6}
                y={-36 + n * 8}
                width={244 - n * 12}
                height="300"
                rx={120 - n * 6}
                fill={fill}
              />
            );
          if (i === 1)
            return (
              <path
                key={n}
                d={`M${n * 17 - 75} 0 l45 65 -55 105 h18 l55 -105 -45 -65Z`}
                fill={fill}
              />
            );
          return (
            <ellipse
              key={n}
              cx={90 + n * 2}
              cy={78 - n}
              rx={160 - n * 9}
              ry={120 - n * 7}
              fill={fill}
            />
          );
        })}
      </svg>
    </motion.div>
  );
}
export default function Gallery() {
  const [active, set] = useState(null),
    origin = useRef(null),
    reduced = useReducedMotion(),
    id = useId();
  function close() {
    set(null);
    origin.current?.focus();
  }
  return (
    <LayoutGroup id={id}>
      <div className="folio-grid">
        {works.map(([name, en], i) => (
          <button
            key={en}
            onClick={(e) => {
              origin.current = e.currentTarget;
              set(i);
            }}
          >
            <Plate i={i} reduced={reduced} />
            <small>PLATE　0{i + 1}</small>
            <strong>{en}</strong>
            {name}
          </button>
        ))}
      </div>
      <AnimatePresence onExitComplete={() => origin.current?.focus()}>
        {active !== null && (
          <motion.div
            className="folio-overlay"
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.18 }}
            onClick={close}
            onKeyDown={(e) => {
              if (e.key === "Escape") close();
              if (e.key === "Tab") e.preventDefault();
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-label={works[active][0]}
              onClick={(e) => e.stopPropagation()}
            >
              <Plate i={active} reduced={reduced} />
              <button autoFocus onClick={close} aria-label="关闭详情">
                ×
              </button>
              <strong>
                {works[active][1]}　{works[active][0]}
              </strong>
              <p>{works[active][2]}</p>
            </section>
          </motion.div>
        )}
      </AnimatePresence>
    </LayoutGroup>
  );
}
