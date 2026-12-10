import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Check, PenLine } from "lucide-react";

export default function Demo() {
  const [open, setOpen] = useState(false),
    [value, setValue] = useState(""),
    [saved, setSaved] = useState("");
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (done) {
      const timer = setTimeout(() => {
        setDone(false);
        setOpen(false);
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [done]);
  const title = "提交反馈";
  return (
    <div className="grid justify-items-center gap-3">
      {open ? (
        <motion.form
          layoutId="panel"
          className="rounded-3xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/50 grid w-72 gap-4"
          onKeyDown={(e) => {
            if (e.key === "Escape") setOpen(false);
          }}
          onSubmit={(e) => {
            e.preventDefault();
            if (!value.trim()) return;
            setSaved(value.trim());
            setValue("");
            setDone(true);
          }}
        >
          {done ? (
            <motion.b
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 text-blue-700"
            >
              <Check size={18} />
              感谢反馈
            </motion.b>
          ) : (
            <>
              <motion.label
                layoutId="title"
                htmlFor="entry"
                className="font-semibold"
              >
                {title}
              </motion.label>
              <input
                id="entry"
                autoFocus
                required
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="你的使用感受…"
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <button
                className="rounded-full bg-slate-900 px-5 py-2 text-sm font-medium text-white"
                disabled={!value.trim()}
              >
                发送评价
              </button>
            </>
          )}
        </motion.form>
      ) : (
        <motion.button
          layoutId="panel"
          className="rounded-full bg-slate-900 px-5 py-2 text-sm font-medium text-white flex items-center gap-2 shadow-md"
          onClick={() => setOpen(true)}
        >
          <PenLine size={15} />
          <motion.span layoutId="title">{title}</motion.span>
        </motion.button>
      )}
    </div>
  );
}
