import React, { useState } from "react";
import { motion, LayoutGroup, MotionConfig, AnimatePresence } from "motion/react";
import { House, Search, Bookmark, Bell, User } from "lucide-react";

const spring = { type: "spring", stiffness: 440, damping: 31 };
const items = [
  ["首页", House],
  ["搜索", Search],
  ["收藏", Bookmark],
  ["通知", Bell],
  ["我的", User],
];

export default function ExpandableIconTabs() {
  const [active, setActive] = useState(0);
  return <MotionConfig transition={spring} reducedMotion="user"><LayoutGroup id={React.useId()}>
    <section className="max-w-full text-center">
      <div role="group" aria-label="图标展开文字胶囊栏" className="inline-flex items-center gap-1 border border-blue-100 rounded-2xl bg-white p-2 shadow-sm">
        {items.map(([label, Icon], index) => <motion.button layout type="button" key={label}
          aria-label={label} aria-pressed={active === index} onClick={() => setActive(index)}
           className="relative flex h-11 cursor-pointer items-center justify-center rounded-full px-3 text-sm font-medium text-slate-600 focus-visible:outline-2 focus-visible:outline-[#1a73e8] aria-pressed:text-[#0b57d0]">
          {active === index && <motion.span layoutId="selection" className="absolute inset-0 rounded-full bg-[#e8f0fe]" />}
          <Icon size={18} className="relative" />
          <AnimatePresence initial={false}>{active === index && <motion.span key="label" initial={{ width: 0, opacity: 0 }} animate={{ width: "auto", opacity: 1 }} exit={{ width: 0, opacity: 0 }} className="relative overflow-hidden whitespace-nowrap"><span className="pl-2">{label}</span></motion.span>}</AnimatePresence>
        </motion.button>)}
      </div>
    </section>
  </LayoutGroup></MotionConfig>;
}
