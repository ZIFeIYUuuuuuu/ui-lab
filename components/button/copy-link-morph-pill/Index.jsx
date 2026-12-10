import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Link2, Check } from "lucide-react";

const base =
  "inline-flex items-center justify-center gap-3 rounded-full px-5 py-3 font-normal cursor-pointer";
const active = "bg-[#d3e3fd] text-[#041e49]";
const white = "border border-[#dadce0] bg-white text-[#202124]";

export default function CopyLinkMorphPill() {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (copied) {
      const timer = setTimeout(() => setCopied(false), 1800);
      return () => clearTimeout(timer);
    }
  }, [copied]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(location.href);
    } catch {
      const field = document.createElement("textarea");
      field.value = location.href;
      document.body.append(field);
      field.select();
      const ok = document.execCommand("copy");
      field.remove();
      if (!ok) return;
    }
    setCopied(true);
  }
  return (
    <motion.button
      layout
      onClick={copy}
      className={base + " " + (copied ? active : white)}
    >
      <motion.span
        key={String(copied)}
        initial={{ scale: 0.7 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring" }}
      >
        {copied ? <Check /> : <Link2 />}
      </motion.span>
      {copied ? "链接已复制" : "复制链接"}
    </motion.button>
  );
}
