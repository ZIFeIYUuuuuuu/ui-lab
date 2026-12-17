import React, { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion, MotionConfig } from "motion/react";
import "./styles.css";
export default function Index() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="sk-confirm-pill">
        <View />
      </div>
    </MotionConfig>
  );
}
function View() {
  const [s, set] = useState(0);
  return (
    <motion.div layout onKeyDown={(e) => e.key === "Escape" && set(0)}>
      {s === 1 ? (
        <>
          <button onClick={() => set(0)}>Cancel</button>
          <motion.button
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={() => set(2)}
          >
            Confirm ✓
          </motion.button>
        </>
      ) : (
        <button onClick={() => set(s ? 0 : 1)}>
          {s ? "✓　Confirmed　↺" : "Send request　↗"}
        </button>
      )}
    </motion.div>
  );
}
