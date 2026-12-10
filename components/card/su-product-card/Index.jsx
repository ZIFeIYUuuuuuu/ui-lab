import React, { useState } from "react";
import { motion } from "motion/react";
const colors = ["#5ba4f5", "#a3adbc", "#394578"],
  names = ["晴空蓝", "冰雾灰", "深海靛"];
export default function Product() {
  const [index, set] = useState(0);
  return (
    <article className="bg-white w-64 rounded-2xl p-3 border border-slate-200 shadow-sm">
      <svg
        viewBox="0 0 232 104"
        className="w-full rounded-xl bg-slate-100"
        aria-label="便携音箱"
      >
        <defs>
          <pattern
            id="holes"
            width="5"
            height="5"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="2" cy="2" r="1" fill="#172337" opacity=".45" />
          </pattern>
        </defs>
        <g transform="rotate(-9 116 52)">
          <rect x="65" y="15" width="106" height="76" rx="21" fill="#35455e" />
          <motion.rect
            x="61"
            y="11"
            width="106"
            height="76"
            rx="21"
            animate={{ fill: colors[index] }}
          />
          <rect
            x="69"
            y="19"
            width="90"
            height="60"
            rx="15"
            fill="url(#holes)"
          />
        </g>
      </svg>
      <div className="flex items-center justify-between mt-3">
        <div>
          <strong>Pocket Speaker</strong>
          <p className="text-xs text-slate-500">{names[index]}</p>
        </div>
        <div className="flex gap-2">
          {colors.map((c, i) => (
            <button
              key={c}
              aria-label={names[i]}
              aria-pressed={index === i}
              style={{ background: c }}
              className="size-4 rounded-full aria-pressed:outline-2 outline-offset-2 outline-slate-500"
              onClick={() => set(i)}
            />
          ))}
        </div>
      </div>
    </article>
  );
}
