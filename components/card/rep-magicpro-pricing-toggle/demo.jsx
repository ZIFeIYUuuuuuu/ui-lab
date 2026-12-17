import React, { useState } from "react";
import "./styles.css";
import { motion, MotionConfig } from "motion/react";
export default function Demo() {
  const [active, set] = useState(false);
  const prices = [15, 45];
  return (
    <MotionConfig reducedMotion="user">
      <section className="rep-magicpro-pricing-toggle">
        <header className="row">
          Monthly
          <button
            role="switch"
            aria-label="Annual billing"
            aria-checked={active}
            onClick={() => set(!active)}
          >
            <motion.i
              animate={{ x: active ? 24 : 0 }}
              transition={{ type: "spring", stiffness: 460, damping: 20 }}
            />
          </button>
          Yearly
          <motion.span
            className="pill"
            animate={{
              scale: active ? 1.08 : 0.94,
              rotate: active ? 5 : 0,
              opacity: active ? 1 : 0.65,
            }}
            transition={{ type: "spring", stiffness: 480, damping: 10 }}
          >
            Save 20%
          </motion.span>
        </header>
        <div>
          {["Creator", "Studio"].map((x, j) => (
            <article className="panel" key={x}>
              <h2>{x}</h2>
              <p>{j ? "For teams" : "For individuals"}</p>
              <main>
                <motion.strong
                  animate={{ y: active ? -68 : 0 }}
                  transition={{ type: "spring", stiffness: 260, damping: 22 }}
                >
                  ${prices[j]}
                  <br />${prices[j] * 0.8}
                </motion.strong>
              </main>
              <small>per month</small>
              <p>
                {active
                  ? "Billed $" + prices[j] * 0.8 * 12 + " yearly"
                  : "Billed monthly"}
              </p>
            </article>
          ))}
        </div>
      </section>
    </MotionConfig>
  );
}
