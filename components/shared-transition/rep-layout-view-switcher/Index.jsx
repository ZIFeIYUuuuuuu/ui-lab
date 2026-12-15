import React from "react";
import "./style.css";
const photos = [0, 1, 2, 3].map(
  (n) => new URL(`./assets/${n}.jpg`, import.meta.url).href,
);
const names = ["Stillwater", "Altitude", "Outlands", "First Light"];
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
export default function Index() {
  const [view, set] = React.useState("List"),
    reduced = useReducedMotion(),
    id = React.useId();
  const transition = reduced
    ? { duration: 0 }
    : { type: "spring", stiffness: 380, damping: 34 };
  return (
    <LayoutGroup id={id}>
      <div className="r5views">
        <nav>
          {["List", "Grid", "Stack"].map((v) => (
            <button key={v} aria-pressed={view === v} onClick={() => set(v)}>
              {view === v && (
                <motion.i layoutId="pill" transition={transition} />
              )}
              <span>{v}</span>
            </button>
          ))}
        </nav>
        <div className={view}>
          {names.map((name, i) => (
            <section key={name}>
              <motion.div
                layoutId={"image" + i}
                transition={transition}
                style={{ borderRadius: 8 }}
              >
                <img src={photos[i]} alt="" />
              </motion.div>
              <motion.b layoutId={"title" + i} transition={transition}>
                {name}
              </motion.b>
              <small>0{i + 1}</small>
            </section>
          ))}
        </div>
      </div>
    </LayoutGroup>
  );
}
