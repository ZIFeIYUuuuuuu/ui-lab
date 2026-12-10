import React, { useState } from "react";
import { motion } from "motion/react";
import { Minus, Plus } from "lucide-react";

const base =
  "inline-flex items-center justify-center gap-3 rounded-full px-5 py-3 font-normal cursor-pointer";
const active = "bg-[#d3e3fd] text-[#041e49]";
const blue = "bg-[#1a73e8] text-white hover:bg-[#1765cc]";

export default function QuantityMorphStepper() {
  const [count, setCount] = useState(0);
  return (
    <motion.div layout className={base + " " + (count ? active : blue)}>
      {count ? (
        <>
          <button aria-label="减少数量" onClick={() => setCount(count - 1)}>
            <Minus />
          </button>
          <span aria-live="polite" className="min-w-8 text-center">
            {count}
          </span>
          <button aria-label="增加数量" onClick={() => setCount(count + 1)}>
            <Plus />
          </button>
        </>
      ) : (
        <button className="flex items-center gap-2" onClick={() => setCount(1)}>
          <Plus size={18} />
          加入清单
        </button>
      )}
    </motion.div>
  );
}
