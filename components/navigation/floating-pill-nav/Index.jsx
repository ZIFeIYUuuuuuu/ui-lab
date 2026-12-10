import React, { useState } from "react";
import { motion, LayoutGroup, MotionConfig } from "motion/react";
import { House, Compass, Heart, User } from "lucide-react";

const spring = { type: "spring", stiffness: 440, damping: 31 };
const items = [
  ["首页", House],
  ["发现", Compass],
  ["喜欢", Heart],
  ["我的", User],
];

export default function FloatingPillNav() {
  const [active, setActive] = useState(0);
  const [hover, setHover] = useState(null);
  return <MotionConfig transition={spring} reducedMotion="user"><LayoutGroup id={React.useId()}>
    <section className="max-w-full text-center">
      <div role="group" aria-label="悬浮磨砂药丸导航" className="inline-flex items-center gap-1 border border-(--gm-border) rounded-full bg-(--gm-container)/90 p-2 backdrop-blur-xl">
        {items.map(([label, Icon], index) => <motion.button layout type="button" key={label}
          aria-label={label} aria-pressed={active === index} onClick={() => setActive(index)}
          onMouseEnter={() => setHover(index)} onMouseLeave={() => setHover(null)} className="relative flex h-11 cursor-pointer items-center justify-center rounded-full px-3 text-sm font-medium text-(--gm-muted) focus-visible:outline-2 focus-visible:outline-(--gm-muted) aria-pressed:text-(--gm-tonal-ink)">
          {hover === index && <motion.span layoutId="hover" className="absolute inset-0 rounded-full bg-(--gm-container-hover)" />}
          {active === index && <motion.span layoutId="selection" className="absolute bottom-0 size-1.5 rounded-full bg-(--gm-accent)" />}
          <Icon size={18} className="relative" />
        </motion.button>)}
      </div>
    </section>
  </LayoutGroup></MotionConfig>;
}
