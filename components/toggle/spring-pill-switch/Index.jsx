import React, { useState } from "react";
import { motion, LayoutGroup, MotionConfig } from "motion/react";
import { Headphones } from "lucide-react";

const spring = { type: "spring", stiffness: 440, damping: 31 };

export default function SpringPillSwitch() {
  const [active, setActive] = useState(false);
  return <MotionConfig transition={spring} reducedMotion="user"><LayoutGroup id={React.useId()}>
    <motion.section layout animate={{ backgroundColor: "#ffffff", color: "#1f1f1f" }}
      className="flex w-80 max-w-full items-center justify-between rounded-3xl border border-(--gm-border) p-6">
      <div><Headphones size={18} className="mb-2 text-(--gm-muted)" /><h2 className="font-semibold">专注模式</h2><p className="mt-1 text-sm opacity-75">{active ? "已开启" : "已关闭"}</p></div>
      <motion.button layout type="button" role="switch" aria-label="专注模式" aria-checked={active}
        onClick={() => setActive(!active)} animate={{ backgroundColor: active ? "#c2d7fa" : "#dee2e8" }}
        className="relative flex h-10 w-[72px] cursor-pointer items-center rounded-full p-1 focus-visible:outline-2 focus-visible:outline-(--gm-muted)"
        style={{ justifyContent: active ? "flex-end" : "flex-start" }}>
        <motion.span layout className="grid size-8 place-items-center rounded-full bg-(--gm-tonal) text-(--gm-tonal-ink)"><motion.span key={String(active)} initial={{ scaleX: 1.32, scaleY: 0.84 }} animate={{ scaleX: 1, scaleY: 1 }} className="size-8 rounded-full bg-(--gm-tonal)" /></motion.span>
      </motion.button>
    </motion.section>
  </LayoutGroup></MotionConfig>;
}
