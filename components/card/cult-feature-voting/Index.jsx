import React, { useState } from "react";
import { motion } from "motion/react";
import { ChevronUp } from "lucide-react";

export default function Demo() {
  const [votes, setVotes] = useState([18, 18]);
  return (
    <ul className="grid w-72 gap-2">
      {[0, 1]
        .sort((a, b) => votes[b] - votes[a])
        .map((i) => (
          <motion.li
            layout
            key={i}
            className="flex items-center gap-4 rounded-2xl bg-white p-3 ring-1 ring-slate-200"
          >
            <button
              aria-label={"支持" + ["离线收藏", "批量导出"][i]}
              onClick={() =>
                setVotes((v) => v.map((n, j) => n + Number(i === j)))
              }
              className="grid w-12 justify-items-center rounded-xl bg-blue-50 py-1 text-sm text-blue-700"
            >
              <ChevronUp size={16} />
              <motion.b
                key={votes[i]}
                initial={{ y: 5 }}
                animate={{ y: 0 }}
                transition={{ type: "spring" }}
              >
                {votes[i]}
              </motion.b>
            </button>
            <span>
              <b>{["离线收藏", "批量导出"][i]}</b>
              <small className="block text-slate-500">
                {["断网时也能阅读", "一次保存多个文件"][i]}
              </small>
            </span>
          </motion.li>
        ))}
    </ul>
  );
}
