import React from "react";
import "../../_shared/tailwind-stage.css";
import "./styles.css";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Camera, Heart, Music, Compass, Settings, Mail } from "lucide-react";
const spring = { type: "spring", stiffness: 320, damping: 24 };
export default function Index() {
  const [x, set] = useState(-99),
    reduce = useReducedMotion();
  return (
    <div
      className="mac-shelf flex"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        set(((e.clientX - r.left) / r.width) * 6 - 0.5);
      }}
      onPointerLeave={() => set(-99)}
    >
      {[Compass, Camera, Music, Mail, Settings, Heart].map((Icon, i) => {
        const scale =
          1 +
          0.54 * Math.cos((Math.min(1, Math.abs(i - x) / 1.75) * Math.PI) / 2);
        return (
          <button key={i} onFocus={() => set(i)} onBlur={() => set(-99)}>
            <motion.div
              animate={{ scale, y: (1 - scale) * 56 }}
              transition={reduce ? { duration: 0 } : spring}
              style={{
                backgroundColor: [
                  "#2788ff",
                  "#414348",
                  "#fd3e61",
                  "#33a8dd",
                  "#777680",
                  "#fd792d",
                ][i],
              }}
            >
              <Icon />
            </motion.div>
            <span style={{ opacity: +(Math.abs(x - i) < 0.5) }}>
              {["Safari", "Camera", "Music", "Mail", "Settings", "Health"][i]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
