import React, { useState } from "react";
import { motion } from "motion/react";
import { Pin, FileText } from "lucide-react";
const files = [
  "Design notes",
  "Material studies",
  "Type specimens",
  "Release plan",
];
export default function PinnedList() {
  const [pins, set] = useState([files[0]]);
  return (
    <section className="w-72 rounded-2xl bg-white border border-slate-200 p-3 shadow-sm">
      <small className="text-blue-700">已置顶 · {pins.length}</small>
      {[...pins, ...files.filter((f) => !pins.includes(f))].map((f) => (
        <motion.button
          key={f}
          layout
          transition={{ type: "spring", bounce: 0.16, duration: 0.45 }}
          aria-pressed={pins.includes(f)}
          onClick={() =>
            set(pins.includes(f) ? pins.filter((x) => x !== f) : [f, ...pins])
          }
          className="flex w-full items-center gap-3 rounded-lg px-2 h-9 text-sm hover:bg-slate-50 aria-pressed:bg-blue-50"
        >
          <FileText size={15} />
          {f}
          <Pin
            size={14}
            className="ml-auto"
            fill={pins.includes(f) ? "#679aff" : "none"}
          />
        </motion.button>
      ))}
    </section>
  );
}
