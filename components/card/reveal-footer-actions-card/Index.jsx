import React, { useState } from "react";
import { motion } from "motion/react";
import { FileText } from "lucide-react";
const surface =
  "relative rounded-2xl border border-[#dadce0] bg-white shadow-[0_2px_8px_#20212409] text-left";
export default function RevealFooterActionsCard() {
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  return (
    <section
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={(e) =>
        setOpen(e.currentTarget.contains(document.activeElement))
      }
      onFocus={() => setOpen(true)}
      onBlur={(e) => setOpen(e.currentTarget.contains(e.relatedTarget))}
      className={surface + " w-80 overflow-hidden"}
    >
      <button
        className="block w-full p-5 text-left"
        onClick={() => setOpen(true)}
      >
        <FileText color="#1a73e8" />
        <h2 className="mt-4 text-lg">品牌视觉指南.pdf</h2>
        <small aria-live="polite">{value || "PDF 文档 · 2.4 MB"}</small>
      </button>
      <motion.div
        inert={!open}
        animate={{ height: open ? 44 : 0, opacity: open ? 1 : 0 }}
        className="flex overflow-hidden bg-[#f8f9fa]"
      >
        {["预览", "复制", "归档"].map((action) => (
          <button
            key={action}
            onClick={() => setValue("已选择" + action)}
            className="flex-1 text-sm text-[#1a73e8] hover:bg-[#e8f0fe]"
          >
            {action}
          </button>
        ))}
      </motion.div>
    </section>
  );
}
