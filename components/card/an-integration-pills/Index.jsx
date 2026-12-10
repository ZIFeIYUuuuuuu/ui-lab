import React, { useState } from "react";
import { motion } from "motion/react";
import { Rss, Zap, Hash, Workflow, Layers, ShoppingBag } from "lucide-react";
const tools = [
  ["Shopify", ShoppingBag],
  ["RSS", Rss],
  ["Zapier", Zap],
  ["Slack", Hash],
  ["Webflow", Layers],
  ["n8n", Workflow],
];
export default function Pills() {
  const [active, set] = useState("");
  return (
    <section className="rounded-3xl bg-white border border-slate-200 shadow-md p-5">
      <div className="grid grid-cols-3 gap-2 pr-4">
        {tools.map(([name, Icon], i) => (
          <motion.button
            key={name}
            whileHover={{ y: -3 }}
            aria-pressed={active === name}
            onClick={() => set(name)}
            className={
              "rounded-full border border-slate-200 flex items-center justify-center gap-1.5 text-sm px-3 py-2 aria-pressed:bg-blue-50 aria-pressed:text-blue-700 " +
              (i > 2 ? "relative left-4" : "")
            }
          >
            <Icon size={15} />
            {name}
          </motion.button>
        ))}
      </div>
      <p role="status" className="text-xs text-center text-slate-500 mt-4">
        {active ? active + " 已连接" : "选择集成工具"}
      </p>
    </section>
  );
}
