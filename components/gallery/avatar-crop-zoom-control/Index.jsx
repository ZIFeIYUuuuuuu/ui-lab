import React, { useState, useRef } from "react";
import { motion } from "motion/react";

const panel =
  "max-w-full w-[348px] rounded-3xl border border-[#dadce0] bg-white px-5 py-4 text-[#202124] [&_header]:flex [&_header]:items-center [&_header]:gap-2 [&_header]:font-medium [&_svg]:text-[#1a73e8] [&_h2]:my-2 [&_h2]:text-xl [&_aside]:my-1 [&_aside]:text-xs [&_aside]:text-[#5f6368] [&_footer]:mt-3 [&_footer]:flex [&_footer]:items-center [&_footer]:justify-between [&_button]:inline-flex [&_button]:items-center [&_button]:gap-2 [&_button]:rounded-full [&_button]:bg-[#e8f0fe] [&_button]:px-3 [&_button]:py-1 [&_button]:text-sm [&_button]:text-[#041e49] [&_button]:cursor-pointer";

export default function AvatarCropZoomControl() {
  const [zoom, scale] = useState(1),
    [pos, move] = useState([0, 0]),
    drag = useRef(null);
  const clamp = (n, z) => Math.max(-80 * z + 60, Math.min(80 * z - 60, n));
  return (
    <section className={panel}>
      <header>头像裁剪</header>
      <div
        aria-label="拖动头像"
        className="relative mx-auto size-[120px] touch-none cursor-grab overflow-hidden rounded-full bg-[#d3e3fd]"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = [e.clientX - pos[0], e.clientY - pos[1]];
        }}
        onPointerMove={(e) => {
          if (drag.current)
            move([
              clamp(e.clientX - drag.current[0], zoom),
              clamp(e.clientY - drag.current[1], zoom),
            ]);
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        <motion.svg
          viewBox="0 0 160 160"
          className="absolute -left-5 -top-5 size-40"
          style={{ x: pos[0], y: pos[1], scale: zoom }}
        >
          <rect width="160" height="160" fill="#d3e3fd" />
          <circle cx="80" cy="63" r="29" fill="#1a73e8" />
          <circle cx="80" cy="153" r="58" fill="#041e49" />
        </motion.svg>
      </div>
      <footer>
        <input
          aria-label="缩放"
          type="range"
          min="1"
          max="2.4"
          step=".1"
          value={zoom}
          onChange={(e) => {
            const z = +e.target.value;
            scale(z);
            move(pos.map((n) => clamp(n, z)));
          }}
        />
        {zoom.toFixed(1)}x
        <button
          onClick={() => {
            scale(1);
            move([0, 0]);
          }}
        >
          复位
        </button>
      </footer>
    </section>
  );
}
