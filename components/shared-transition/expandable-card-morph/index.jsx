import React, { useState, useId } from "react";
import { motion, LayoutGroup, useReducedMotion } from "motion/react";
import "./styles.css";

const samples = [
  ["Laid", "条纹纸", "细密平行的帘纹保留了造纸网的方向。"],
  ["Wove", "平纹纸", "均匀细腻的纸面适合呈现连续渐变。"],
  ["Grain", "颗粒纸", "交错的纹理让油墨留下细碎的白点。"],
];
export default function ExpandableCardMorph({ items = samples }) {
  const [active, setActive] = useState(null),
    [saved, setSaved] = useState({});
  const id = useId(),
    reduced = useReducedMotion();
  return (
    <LayoutGroup id={id}>
      <section
        className="paper-index"
        onKeyDown={(e) => {
          if (e.key === "Escape" && active !== null) {
            document.getElementById(id + active)?.focus();
            setActive(null);
          }
        }}
      >
        {items.map(([name, label, description], i) => (
          <motion.article
            key={name}
            layout
            transition={
              reduced
                ? { duration: 0 }
                : { type: "spring", stiffness: 420, damping: 39 }
            }
          >
            <button
              id={id + i}
              aria-expanded={active === i}
              onClick={() => setActive(active === i ? null : i)}
            >
              <motion.i layoutId={"paper-" + i} className={"paper-" + i} />
              <strong>{name}</strong>
              <span>{label}</span>
              <b>{active === i ? "−" : "+"}</b>
            </button>
            {active === i && (
              <div className="paper-detail">
                {description}
                <button
                  aria-pressed={!!saved[i]}
                  onClick={() => setSaved({ ...saved, [i]: !saved[i] })}
                >
                  {saved[i] ? "已收藏" : "收藏纸样"}
                </button>
              </div>
            )}
          </motion.article>
        ))}
      </section>
    </LayoutGroup>
  );
}
