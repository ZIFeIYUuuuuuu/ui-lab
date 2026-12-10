import React from "react";
import { useState } from "react";
import { motion } from "motion/react";
export default function GlimpsePreview() {
  const [open, setOpen] = useState(false);
  return (
    <p className="mt-32 text-sm text-slate-600">
      探索{" "}
      <span
        className="relative inline-block"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
      >
        <a
          href="#atlas"
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setOpen(false);
          }}
          className="font-semibold text-blue-700 underline decoration-blue-200 underline-offset-4"
        >
          设计图谱 ↗
        </a>
        {open && (
          <motion.span
            role="tooltip"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 23 }}
            className="absolute bottom-full left-1/2 w-56 -translate-x-1/2 pb-2"
          >
            <span className="block overflow-hidden rounded-xl border border-slate-200 bg-white shadow-md">
              <span
                className="block h-14"
                style={{
                  background:
                    "radial-gradient(circle at 70% 90%,#1351ad 0 21%,transparent 22%),repeating-linear-gradient(125deg,#e2edff 0 18px,#bed8ff 18px 36px)",
                }}
              />
              <b className="block px-3 pt-2 text-slate-900">设计图谱</b>
              <span className="block px-3 pb-3 text-xs">
                从几何构成到界面中的空间关系。
              </span>
            </span>
          </motion.span>
        )}
      </span>{" "}
      中的视觉研究。
    </p>
  );
}
