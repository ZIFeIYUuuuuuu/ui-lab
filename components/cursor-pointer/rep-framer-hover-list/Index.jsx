import React from "react";
import "./style.css";
const photos = [0, 1, 2, 3].map(
  (n) => new URL(`./assets/${n}.jpg`, import.meta.url).href,
);
const names = ["Stillwater", "Altitude", "Outlands", "First Light"];
import {
  motion,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from "motion/react";
export default function Index() {
  const [active, set] = React.useState(-1),
    reduced = useReducedMotion(),
    root = React.useRef(null),
    last = React.useRef(0);
  const x = useMotionValue(0),
    y = useMotionValue(0),
    spring = { stiffness: 260, damping: 26 },
    sx = useSpring(x, spring),
    sy = useSpring(y, spring);
  function show(e, i) {
    const r = root.current.getBoundingClientRect(),
      size = root.current.lastElementChild.offsetWidth;
    const px = e.clientX ? e.clientX - r.left : r.width * 0.73,
      py = e.clientY
        ? e.clientY - r.top
        : e.currentTarget.offsetTop + e.currentTarget.offsetHeight / 2;
    x.set(Math.min(r.width - size, Math.max(0, px - size * 0.3)));
    y.set(Math.min(r.height - size * 0.75, Math.max(0, py - size * 0.375)));
    if (active === -1) {
      sx.jump(x.get());
      sy.jump(y.get());
    }
    last.current = i;
    set(i);
  }
  return (
    <div
      ref={root}
      className="r5work"
      onPointerLeave={() => set(-1)}
      onBlur={() => set(-1)}
      onKeyDown={(e) => {
        if (e.key === "Escape") set(-1);
      }}
    >
      {names.map((n, i) => (
        <button
          key={n}
          data-active={active === i}
          onFocus={(e) => show(e, i)}
          onPointerEnter={(e) => show(e, i)}
          onPointerMove={(e) => show(e, i)}
        >
          <small>0{i + 1}</small>
          {n}
          <span>↗</span>
        </button>
      ))}
      <motion.div
        initial={false}
        style={{ x: reduced ? x : sx, y: reduced ? y : sy }}
        animate={{
          opacity: active < 0 ? 0 : 1,
          scale: active < 0 ? 0.78 : 1,
          rotate: reduced ? 0 : active % 2 ? 5 : -5,
        }}
        transition={
          reduced
            ? { duration: 0 }
            : { type: "spring", stiffness: 360, damping: 28 }
        }
      >
        {photos.map((src, i) => (
          <img
            key={src}
            src={src}
            alt=""
            style={{ opacity: i === last.current ? 1 : 0 }}
          />
        ))}
      </motion.div>
    </div>
  );
}
