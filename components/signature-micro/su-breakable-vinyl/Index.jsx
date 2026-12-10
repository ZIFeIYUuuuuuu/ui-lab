/* MIT License

Copyright (c) 2024 Eduardo Calvo

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
 */
import React from "react";
import { motion } from "motion/react";
import { cn } from "../../_shared/cn.js";
export const jitter = (seed) => {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};
const CRACK_ORIGIN = [54, 46];
const CRACK_ANGLES = [-28, 98, 214];
const crackLine = (angle, seed) => {
  const a = (angle * Math.PI) / 180;
  const along = [Math.cos(a), Math.sin(a)];
  const across = [-along[1], along[0]];
  return [8, 18, 28, 38, 48, 60, 75].map((r, i) => {
    const off = (jitter(seed * 10 + i) - 0.5) * 5;
    return [
      CRACK_ORIGIN[0] + along[0] * r + across[0] * off,
      CRACK_ORIGIN[1] + along[1] * r + across[1] * off,
    ];
  });
};
const SHARDS = CRACK_ANGLES.map((start, i) => {
  const end = CRACK_ANGLES[(i + 1) % CRACK_ANGLES.length] + (i === 2 ? 360 : 0);
  const out = crackLine(start, i + 1);
  const back = crackLine(end, ((i + 1) % 3) + 1).reverse();
  const rim = [];
  for (let a = start + 12; a < end; a += 14) {
    const r = (a * Math.PI) / 180;
    rim.push([
      CRACK_ORIGIN[0] + Math.cos(r) * 80,
      CRACK_ORIGIN[1] + Math.sin(r) * 80,
    ]);
  }
  const points = [CRACK_ORIGIN, ...out, ...rim, ...back];
  const mid = (((start + end) / 2) * Math.PI) / 180;
  const [cx, cy] = points.reduce(
    ([x, y], [px, py]) => [x + px / points.length, y + py / points.length],
    [0, 0],
  );
  return {
    centre: `${cx.toFixed(1)}% ${cy.toFixed(1)}%`,
    clip: `polygon(${points.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(", ")})`,
    push: [Math.cos(mid) * 4, Math.sin(mid) * 4],
    spin: (i - 1) * 4,
  };
});
function DiscFace({ cover, spinning }) {
  return (
    <>
      <div
        className={cn(
          "absolute inset-0 rounded-full bg-[#0d0d0d]",
          spinning && "motion-safe:animate-[spin_6s_linear_infinite]",
        )}
        style={{
          backgroundImage: [
            "radial-gradient(circle, transparent 0 61%, rgb(255 255 255 / 0.07) 61.5% 62.5%, transparent 63% 73%, rgb(255 255 255 / 0.07) 73.5% 74.5%, transparent 75% 85%, rgb(255 255 255 / 0.07) 85.5% 86.5%, transparent 87%)",
            "repeating-radial-gradient(circle, rgb(255 255 255 / 0.035) 0 0.5px, transparent 0.5px 2.5px)",
          ].join(", "),
        }}
      >
        <span className="absolute inset-[31%] overflow-hidden rounded-full ring-2 ring-black/60">
          <img
            alt=""
            className="pointer-events-none absolute inset-0 size-full scale-125 object-cover"
            draggable={false}
            src={cover}
          />
          <span className="absolute inset-[44%] rounded-full bg-[#0d0d0d] ring-1 ring-white/20" />
        </span>
      </div>
      <span
        className="pointer-events-none absolute inset-0 rounded-full mix-blend-screen"
        style={{
          background:
            "conic-gradient(from 20deg, transparent 0deg, rgb(255 255 255 / 0.14) 18deg, transparent 42deg, transparent 180deg, rgb(255 255 255 / 0.1) 198deg, transparent 222deg)",
        }}
      />
      <span className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-white/10" />
    </>
  );
}
const art =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#1a73e8"/><circle cx="22" cy="44" r="36" fill="#acd5ff"/></svg>',
  );
export default function Demo() {
  const [v, setV] = React.useState(0);
  const toggle = () => setV(!v);
  const [k, setK] = React.useState(false);
  return (
    <section className="grid justify-items-center gap-3">
      <button
        aria-label={v ? "暂停" : "播放"}
        onClick={toggle}
        className="relative size-36"
      >
        {SHARDS.map((s, i) => (
          <motion.span
            key={i}
            animate={{
              x: k ? s.push[0] * 2 : 0,
              y: k ? s.push[1] * 2 : 0,
              rotate: k ? s.spin : 0,
            }}
            style={{ clipPath: s.clip }}
            className="absolute inset-0"
          >
            <DiscFace spinning={!!v} cover={art} />
          </motion.span>
        ))}
      </button>
      <button
        onClick={() => {
          setK(!k);
          if (k) setV(0);
        }}
      >
        {k ? "复原唱片" : "拆分唱片"}
      </button>
    </section>
  );
}
