import React from "react";
import "../../_shared/tailwind-stage.css";
import "./styles.css";
import {
  motion,
  useTransform,
  useSpring,
  useReducedMotion,
} from "motion/react";
const photos = [
  new URL("./assets/1470252649378-9c29740c9fa8.jpg", import.meta.url).href,
  new URL("./assets/1507525428034-b723cf961d3e.jpg", import.meta.url).href,
  new URL("./assets/1470770841072-f978cf4d019e.jpg", import.meta.url).href,
  new URL("./assets/1519681393784-d120267933ba.jpg", import.meta.url).href,
  new URL("./assets/1464822759023-fed622ff2c3b.jpg", import.meta.url).href,
  new URL("./assets/1470071459604-3b5ec3a7fe05.jpg", import.meta.url).href,
  new URL("./assets/1501785888041-af3ef285b470.jpg", import.meta.url).href,
  new URL("./assets/1472214103451-9374bd1c798e.jpg", import.meta.url).href,
  new URL("./assets/1500530855697-b586d89ba3ee.jpg", import.meta.url).href,
];
export default function Index() {
  const y = useSpring(0, { stiffness: 80, damping: 19 }),
    inverse = useTransform(y, (v) => -v),
    reduce = useReducedMotion();
  return (
    <div
      className="parallax-grid flex overflow-hidden"
      onPointerMove={(e) =>
        y.set((e.clientY / innerHeight - 0.5) * innerHeight * 0.7)
      }
      onWheel={(e) =>
        y.set(
          Math.max(
            -innerHeight * 0.35,
            Math.min(innerHeight * 0.35, y.get() + e.deltaY * 0.45),
          ),
        )
      }
    >
      {[0, 1, 2].map((i) => (
        <motion.div key={i} style={{ y: reduce ? 0 : i === 1 ? inverse : y }}>
          {photos.slice(i * 3, i * 3 + 3).map((src) => (
            <img key={src} src={src} alt="Landscape" />
          ))}
        </motion.div>
      ))}
    </div>
  );
}
