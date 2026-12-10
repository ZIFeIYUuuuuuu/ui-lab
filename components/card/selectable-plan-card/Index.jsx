import React, { useState } from "react";
import { motion } from "motion/react";
import { Layers, Check } from "lucide-react";
const surface =
  "relative rounded-2xl border border-[#dadce0] bg-white shadow-[0_2px_8px_#20212409] text-left";
export default function SelectablePlanCard() {
  const [value, setValue] = useState(0);
  return (
    <div className="flex gap-3">
      {["标准版", "专业版"].map((title, i) => (
        <button
          key={title}
          aria-pressed={value === i}
          onClick={() => setValue(i)}
          className={surface + " isolate w-44 p-5"}
        >
          {value === i && (
            <motion.span
              layoutId="plan"
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
              className="absolute inset-0 -z-10 rounded-2xl border border-[#1a73e8] bg-[#e8f0fe]"
            >
              <Check
                size={18}
                className="absolute top-3 right-3 rounded-full bg-[#1a73e8] p-0.5 text-white"
              />
            </motion.span>
          )}
          <Layers size={22} />
          <h2 className="mt-6 text-lg">{title}</h2>
          <small>{i ? "共享项目与团队协作" : "个人项目与文件管理"}</small>
        </button>
      ))}
    </div>
  );
}
