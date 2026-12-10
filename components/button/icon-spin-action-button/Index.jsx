import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { RefreshCw } from "lucide-react";

const white = "border border-[#dadce0] bg-white text-[#202124]";
const blue = "bg-[#1a73e8] text-white hover:bg-[#1765cc]";

export default function IconSpinActionButton() {
  const [busy, setBusy] = useState(false);
  const [time, setTime] = useState("");
  useEffect(() => {
    if (busy) {
      const timer = setTimeout(() => {
        setTime(new Date().toLocaleTimeString("zh-CN"));
        setBusy(false);
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [busy]);
  return (
    <div className="relative grid justify-items-center">
      <motion.button
        layout
        aria-label="同步"
        disabled={busy}
        onClick={() => setBusy(true)}
        className={
          "flex h-12 items-center justify-center gap-2 rounded-full " +
          blue +
          (busy ? " px-5" : " w-12")
        }
      >
        <motion.span
          animate={{ rotate: busy ? 360 : 0 }}
          transition={{ duration: busy ? 1.2 : 0, ease: "linear" }}
        >
          <RefreshCw size={19} />
        </motion.span>
        {busy && "同步中"}
      </motion.button>
      <small
        aria-live="polite"
        className="absolute top-full mt-3 whitespace-nowrap text-gray-600"
      >
        {time && "更新于 " + time}
      </small>
    </div>
  );
}
