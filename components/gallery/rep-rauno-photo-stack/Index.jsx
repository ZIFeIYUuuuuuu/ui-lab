import React from "react";
import "./style.css";
const photos = [0, 1, 2, 3].map(
  (n) => new URL(`./assets/${n}.jpg`, import.meta.url).href,
);
const names = ["Stillwater", "Altitude", "Outlands", "First Light"];
import {
  motion,
  useReducedMotion,
  useMotionValue,
  useTransform,
  animate,
} from "motion/react";
function Print({ index, depth, next }) {
  const x = useMotionValue(0),
    y = useMotionValue(0),
    tilt = useTransform(x, (v) => v * 0.08),
    turn = useTransform(x, (v) => -v * 0.07),
    reduced = useReducedMotion(),
    drag = React.useRef({}).current;
  const spring = reduced
    ? { duration: 0 }
    : { type: "spring", stiffness: 310, damping: 24 };
  function reset() {
    animate(x, 0, spring);
    animate(y, 0, spring);
  }
  async function toss(dir, width) {
    if (drag.busy) return;
    drag.busy = true;
    if (!reduced)
      await animate(x, dir * Math.max(width * 1.17, Math.abs(x.get())), {
        duration: 0.19,
        ease: "easeOut",
      });
    next();
    requestAnimationFrame(() => {
      reset();
      drag.busy = false;
    });
  }
  function finish(e) {
    if (drag.id !== e.pointerId) return;
    drag.id = null;
    let dx = x.get(),
      v = e.timeStamp - drag.t < 65 ? drag.speed : 0;
    if (
      e.type === "pointerup" &&
      (drag.dist < 5 || Math.abs(dx) > 54 || Math.abs(v) > 0.55)
    )
      toss(drag.dist < 5 ? 1 : Math.sign(dx || v), e.currentTarget.offsetWidth);
    else reset();
  }
  return (
    <motion.div
      className="r5print"
      style={{ zIndex: 4 - depth, pointerEvents: depth ? "none" : "auto" }}
      animate={{
        rotate: [-2, 7, -11, 14][depth],
        x: [0, 10, -11, 6][depth],
        y: [0, -4, -7, -9][depth],
      }}
      transition={spring}
    >
      <motion.button
        disabled={!!depth}
        aria-label={"Next photo · " + names[index]}
        style={{ x, y, rotate: tilt, rotateY: turn, transformPerspective: 700 }}
        onPointerDown={(e) => {
          if (drag.busy || e.button || !e.isPrimary) return;
          x.stop();
          y.stop();
          e.currentTarget.setPointerCapture(e.pointerId);
          Object.assign(drag, {
            id: e.pointerId,
            start: e.clientX - x.get(),
            top: e.clientY - y.get(),
            dist: 0,
            speed: 0,
            t: e.timeStamp,
          });
        }}
        onPointerMove={(e) => {
          if (drag.id !== e.pointerId) return;
          let dx = e.clientX - drag.start;
          drag.speed = (dx - x.get()) / Math.max(8, e.timeStamp - drag.t);
          drag.t = e.timeStamp;
          x.set(dx);
          y.set((e.clientY - drag.top) * 0.55);
          drag.dist = Math.max(drag.dist, Math.hypot(dx, y.get()));
        }}
        onPointerUp={finish}
        onPointerCancel={finish}
        onClick={(e) => {
          if (!e.detail) toss(1, e.currentTarget.offsetWidth);
        }}
      >
        <img draggable="false" src={photos[index]} alt={names[index]} />
      </motion.button>
    </motion.div>
  );
}
export default function Index() {
  const [top, set] = React.useState(0);
  return (
    <div className="r5album">
      {photos.map((_, i) => (
        <Print
          key={i}
          index={i}
          depth={(i - top + 4) % 4}
          next={() => set((t) => (t + 1) % 4)}
        />
      ))}
      <output>
        {names[top]}　·　0{top + 1} / 04
      </output>
    </div>
  );
}
