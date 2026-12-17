import React from "react";
import "../../_shared/tailwind-stage.css";
import "./styles.css";
import { useState } from "react";
import { motion, useReducedMotion, AnimatePresence } from "motion/react";
import { Zap } from "lucide-react";
const spring = { type: "spring", stiffness: 320, damping: 24 };
export default function Index() {
  const [annual, set] = useState(false),
    reduce = useReducedMotion();
  return (
    <div className="pricing-matrix">
      <nav className="flex relative">
        {["Monthly", "Yearly"].map((v, i) => (
          <button
            key={v}
            className="relative flex-1"
            aria-pressed={annual === !!i}
            onClick={() => set(!!i)}
          >
            {annual === !!i && (
              <motion.i
                layoutId="cycle"
                transition={reduce ? { duration: 0 } : spring}
              />
            )}
            <span className="relative">{v}</span>
          </button>
        ))}
      </nav>
      <div className="flex gap-3">
        {["Basic", "Studio"].map((t, i) => (
          <article key={t}>
            <div className="flex items-center justify-between">
              {t}
              {!!i && <Zap size={16} fill="currentColor" />}
            </div>
            <div className="flex items-center">
              $
              <b className="relative overflow-hidden">
                <AnimatePresence>
                  <motion.span
                    key={String(annual)}
                    initial={{ y: reduce ? 0 : "100%" }}
                    animate={{ y: 0 }}
                    exit={{ y: reduce ? 0 : "-100%" }}
                    transition={{ duration: 0.36 }}
                  >
                    {(annual ? [8, 24] : [10, 30])[i]}
                  </motion.span>
                </AnimatePresence>
              </b>
              /mo
            </div>
            <small>
              {annual ? (i ? "$288" : "$96") + " annually" : "Billed monthly"}
            </small>
            <footer>{i ? "Unlimited projects" : "5 projects"}</footer>
          </article>
        ))}
      </div>
    </div>
  );
}
