import React, { useState } from "react";
import { motion } from "motion/react";
import { ChevronDown, Layers } from "lucide-react";

export default function Demo() {
  const [open, setOpen] = useState(false);
  return (
    <motion.section
      layout
      transition={{ type: "spring", stiffness: 200, damping: 20 }}
      className="rounded-3xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/50 w-72"
    >
      <button
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-3 text-left"
      >
        <Layers
          className="rounded-xl bg-blue-100 p-2 text-blue-700"
          size={42}
        />
        <span className="grow">
          <b>无损音频</b>
          <small className="block text-slate-500">查看录音规格</small>
        </span>
        <ChevronDown style={{ rotate: open ? "180deg" : "0deg" }} />
      </button>
      <motion.div
        animate={{ height: open ? "auto" : 0, opacity: +open }}
        className="overflow-hidden"
      >
        <div className="flex items-center justify-between border-t border-slate-100 pt-3 mt-4 text-xs">
          <span className="rounded-md bg-slate-100 p-2">24 bit</span>
          <span>96 kHz · WAV</span>
          <button
            tabIndex={open ? 0 : -1}
            onClick={() => setOpen(false)}
            className="text-blue-700"
          >
            收起
          </button>
        </div>
      </motion.div>
    </motion.section>
  );
}
