import React from "react";
import { useState, useRef } from "react";
import { motion } from "motion/react";
import { X } from "lucide-react";
const action = "rounded-lg bg-[#1a73e8] px-4 py-2 text-sm text-white";
export default function DialogStack() {
  const [step, setStep] = useState(-1);
  const trigger = useRef(null);
  function close() {
    setStep(-1);
    trigger.current?.focus();
  }
  return (
    <>
      <button ref={trigger} className={action} onClick={() => setStep(0)}>
        创建共享空间
      </button>
      {step >= 0 && (
        <section
          onKeyDown={(e) => {
            if (e.key === "Escape") close();
          }}
          className="fixed inset-0 grid place-items-center bg-slate-900/15"
        >
          {["创建空间", "邀请成员", "确认设置"]
            .slice(0, step + 1)
            .map((title, i) => (
              <motion.div
                key={title}
                inert={i !== step}
                aria-hidden={i !== step}
                role="dialog"
                aria-label={title}
                aria-modal="true"
                initial={{ opacity: 0, y: 15 }}
                animate={{
                  opacity: 1,
                  y: (i - step) * 12,
                  scale: 1 - (step - i) * 0.055,
                }}
                transition={{ type: "spring", damping: 25, stiffness: 330 }}
                className="absolute w-[min(310px,90vw)] rounded-2xl border border-slate-200 bg-white p-5 shadow-lg"
              >
                <div className="flex justify-between text-xs text-blue-700">
                  空间设置 · {i + 1} / 3
                  <button aria-label="关闭" onClick={close}>
                    <X size={16} />
                  </button>
                </div>
                <h2 className="mt-3 font-semibold">{title}</h2>
                <p className="mt-1 text-sm text-slate-500">
                  {
                    [
                      "为团队建立独立的协作空间。",
                      "空间创建后，可通过链接邀请同事。",
                      "你的团队空间已准备就绪。",
                    ][i]
                  }
                </p>
                <footer className="mt-5 flex justify-end gap-4 text-sm">
                  {i > 0 && (
                    <button onClick={() => setStep(i - 1)}>返回</button>
                  )}
                  <button
                    autoFocus
                    className={action}
                    onClick={() => (i === 2 ? close() : setStep(i + 1))}
                  >
                    {i === 2 ? "完成" : "下一步"}
                  </button>
                </footer>
              </motion.div>
            ))}
        </section>
      )}
    </>
  );
}
