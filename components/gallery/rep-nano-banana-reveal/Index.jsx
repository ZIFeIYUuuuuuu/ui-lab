import React, { useState, useEffect } from "react";
import { useReducedMotion } from "motion/react";
import { Sparkles, Check } from "lucide-react";
import "./styles.css";
const photos = [
  new URL("./assets/0.jpg", import.meta.url).href,
  new URL("./assets/1.jpg", import.meta.url).href,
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
  const [index, select] = useState(0);
  return (
    <section className={"r10 " + (fog ? "fog" : "")}>
      {photos.map((src, i) => (
        <img
          key={src}
          src={src}
          alt={i ? "晨雾" : "湖畔"}
          style={{ opacity: +(i === index) }}
        />
      ))}
      <div className="mist fill">
        <div className="fill aurora" />
        {Array.from({ length: 52 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 37) % 100) + "%",
              top: ((i * i * 13) % 101) + "%",
              animationDelay: -i * 0.33 + "s",
            }}
          />
        ))}
      </div>
      <footer>
        <div className="choices glass">
          {photos.map((src, i) => (
            <button
              key={src}
              aria-label={"照片 " + (i + 1)}
              aria-pressed={index === i}
              onClick={() => {
                select(i);
                replay();
              }}
            >
              <img src={src} alt="" />
            </button>
          ))}
        </div>
        <button className="primary" onClick={replay}>
          {reduced && run ? <Check /> : <Sparkles />}重播
        </button>
      </footer>
    </section>
  );
}
