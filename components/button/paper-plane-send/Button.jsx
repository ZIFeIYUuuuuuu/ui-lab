import React, { useState } from "react";
import { motion, MotionConfig } from "motion/react";
import { Check, Send } from "lucide-react";
import { cn } from "../../_shared/cn.js";

export default function PaperPlaneSend() {
  const [sent, setSent] = useState(false);
  const Icon = sent ? Check : Send;
  return <MotionConfig reducedMotion="user">
    <motion.button type="button" whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }}
      onClick={() => setSent(!sent)} aria-pressed={sent}
      className={cn("inline-flex cursor-pointer items-center gap-3 rounded-full border border-(--gm-border) bg-(--gm-tonal) hover:bg-(--gm-tonal-hover) px-6 py-3 font-medium text-(--gm-tonal-ink) focus-visible:outline-2", sent && "bg-(--gm-tonal-hover)")}>
      <motion.span key={String(sent)} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }}>
        <Icon size={19} aria-hidden="true" />
      </motion.span>
      {sent ? "已发送" : "发送纸飞机"}
    </motion.button>
  </MotionConfig>;
}
