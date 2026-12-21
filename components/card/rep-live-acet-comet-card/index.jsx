import React from "react";
import photo from "./assets/photo.jpg";

import {
  motion,
  useSpring,
  useTransform,
  useMotionTemplate,
  useReducedMotion,
} from "motion/react";
export default function Comet() {
  const reduce = useReducedMotion(),
    spring = { stiffness: 200, damping: 22 },
    x = useSpring(0, spring),
    y = useSpring(0, spring);
  const rotateX = useTransform(y, (v) => (reduce ? 0 : v * 36)),
    rotateY = useTransform(x, (v) => (reduce ? 0 : -v * 36));
  const tx = useTransform(x, (v) => (reduce ? 0 : v * 40)),
    ty = useTransform(y, (v) => (reduce ? 0 : -v * 40));
  const gx = useTransform(x, (v) => 50 + 100 * v),
    gy = useTransform(y, (v) => 50 + 100 * v);
  const background = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%,rgba(255,255,255,.9) 10%,rgba(255,255,255,.75) 20%,transparent 80%)`;
  function move(e) {
    const b = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - b.left) / b.width - 0.5);
    y.set((e.clientY - b.top) / b.height - 0.5);
  }
  return (
    <div className="perspective-distant transform-3d flow-root">
      <motion.div
        onPointerMove={move}
        onPointerLeave={() => {
          x.set(0);
          y.set(0);
        }}
        whileHover={reduce ? {} : { scale: 1.05, z: 50 }}
        style={{
          rotateX,
          rotateY,
          x: tx,
          y: ty,
          boxShadow:
            "0 520px 146px #00000003,0 333px 133px #0000000a,0 83px 83px #00000042,0 21px 46px #0000004a",
        }}
        className="relative rounded-2xl"
      >
        <button
          type="button"
          className="flex w-80 cursor-pointer flex-col items-stretch rounded-[16px] border-0 bg-[#1F2121] saturate-0 my-20 p-4"
          aria-label="View invite F7RA"
        >
          <div className="mx-2 flex-1">
            <div className="relative mt-2 aspect-[3/4] w-full">
              <img
                loading="lazy"
                className="absolute inset-0 h-full w-full rounded-[16px] bg-[#000000] object-cover contrast-75"
                alt="Invite background"
                src={photo}
              />
            </div>
          </div>
          <div className="mt-2 flex flex-shrink-0 items-center justify-between p-4 font-mono text-white">
            <div className="text-xs">Comet Invitation</div>
            <div className="text-xs text-gray-300 opacity-50">#F7RA</div>
          </div>
        </button>
        <motion.div
          className="pointer-events-none absolute inset-0 rounded-2xl mix-blend-overlay"
          style={{ opacity: 0.6, background }}
        />
      </motion.div>
    </div>
  );
}
