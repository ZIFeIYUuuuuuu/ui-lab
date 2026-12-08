import React, { useId, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  LayoutGroup,
} from "motion/react";
import "./styles.css";
const works = [
  ["浮层抽屉", "pattern--floating-drawer.jpg"],
  ["自适应浮层", "pattern--adaptive-popover.jpg"],
  ["堆叠提示", "pattern--stacked-toast.jpg"],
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
      <img src={"/workbench-media/terms/" + works[i][1]} alt={works[i][0] + "交互案例截图"} />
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
            <strong>{name}</strong>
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
                {works[active][0]}
              </strong>
              
            </section>
          </motion.div>
        )}
      </AnimatePresence>
    </LayoutGroup>
  );
}
