import React, { useState } from "react";
import { motion, LayoutGroup, MotionConfig, AnimatePresence } from "motion/react";
import { Sun, Moon } from "lucide-react";

const spring = { type: "spring", stiffness: 440, damping: 31 };

export default function IconMorphThemeToggle() {
  const [active, setActive] = useState(false);
  const Icon = active ? Moon : Sun;
  return <MotionConfig transition={spring} reducedMotion="user"><LayoutGroup id={React.useId()}>
    <motion.section layout animate={{ backgroundColor: active ? "#202947" : "#ffffff", color: active ? "#ffffff" : "#20345a" }}
      className="flex w-80 max-w-full items-center justify-between rounded-3xl border border-blue-100 p-6 shadow-sm">
      <div><h2 className="font-semibold">阅读主题</h2><p className="mt-1 text-sm opacity-75">{active ? "月夜" : "日光"}</p></div>
      <motion.button layout type="button" role="switch" aria-label="阅读主题" aria-checked={active}
        onClick={() => setActive(!active)} animate={{ backgroundColor: active ? "#1a73e8" : "#e1e7ef" }}
        className="relative flex h-10 w-[72px] cursor-pointer items-center rounded-full p-1 focus-visible:outline-2 focus-visible:outline-blue-500"
        style={{ justifyContent: active ? "flex-end" : "flex-start" }}>
        <motion.span layout className="grid size-8 place-items-center rounded-full bg-white text-[#0b57d0] shadow-sm"><AnimatePresence mode="wait" initial={false}><motion.span key={String(active)} initial={{ rotate: -75, scale: 0.4 }} animate={{ rotate: 0, scale: 1 }} exit={{ rotate: 75, scale: 0.4 }}><Icon size={19} /></motion.span></AnimatePresence></motion.span>
      </motion.button>
    </motion.section>
  </LayoutGroup></MotionConfig>;
}
