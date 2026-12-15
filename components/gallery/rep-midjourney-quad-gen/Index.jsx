import React, { useState, useEffect, useId } from "react";
import { motion, useReducedMotion, LayoutGroup } from "motion/react";
import { RotateCcw, ChevronLeft, Maximize2, Check } from "lucide-react";
import "./styles.css";
const photos = [
  new URL("./assets/0.jpg", import.meta.url).href,
  new URL("./assets/1.jpg", import.meta.url).href,
  new URL("./assets/2.jpg", import.meta.url).href,
  new URL("./assets/3.jpg", import.meta.url).href,
];
function useReveal() {
  const reduced = useReducedMotion();
  const [run, restart] = useState(0);
  const [fog, setFog] = useState(!reduced);
  useEffect(() => {
    if (reduced) {
      setFog(false);
      return;
    }
    setFog(true);
    const timer = setTimeout(() => setFog(false), run ? 350 : 160);
    return () => clearTimeout(timer);
  }, [run, reduced]);
  return [fog, () => restart((v) => v + 1), reduced, run];
}
export default function Index() {
  const [fog, replay, reduced, run] = useReveal();
  const [focus, set] = useState(null);
  const id = useId();
  return (
    <LayoutGroup id={id}>
      <section
        className="r11"
        onKeyDown={(e) => {
          if (e.key === "Escape") set(null);
        }}
      >
        {photos.map((src, i) => (
          <motion.button
            key={src}
            layoutId={"photo" + i}
            className={"tile " + (focus === i ? "full" : "")}
            tabIndex={focus === null || focus === i ? 0 : -1}
            aria-label={focus === i ? "返回" : "放大 " + (i + 1)}
            transition={{
              layout: {
                duration: reduced ? 0 : 0.46,
                ease: [0.2, 0.75, 0.23, 1],
              },
            }}
            onClick={() => set(focus === i ? null : i)}
          >
            <img
              src={src}
              alt=""
              style={{
                filter: fog
                  ? "blur(19px) contrast(.42)"
                  : "blur(0px) contrast(1)",
                transition: fog
                  ? "filter .25s"
                  : "filter 1.7s " + [0, 0.44, 0.76, 0.21][i] + "s",
              }}
            />
            <span className="glass">
              {focus === i ? <ChevronLeft /> : <Maximize2 />}
            </span>
          </motion.button>
        ))}
        <button
          className="again"
          onClick={() => {
            set(null);
            replay();
          }}
        >
          {reduced && run ? <Check /> : <RotateCcw />}重播
        </button>
      </section>
    </LayoutGroup>
  );
}
