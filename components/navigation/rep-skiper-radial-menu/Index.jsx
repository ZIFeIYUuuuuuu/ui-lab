import React from "react";
import "../../_shared/tailwind-stage.css";
import "./styles.css";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Plus, Camera, Heart, Music, Mail, Moon } from "lucide-react";
const spring = { type: "spring", stiffness: 320, damping: 24 };
const icons = [Camera, Heart, Music, Moon, Mail];
export default function Index() {
  const [open, set] = useState(false),
    [n, choose] = useState(-1),
    reduce = useReducedMotion(),
    Icon = icons[n] || Plus;
  return (
    <div className="radial-menu relative">
      {icons.map((Item, i) => {
        let a = (i * Math.PI) / 4;
        return (
          <motion.button
            key={i}
            aria-label={["Photo", "Favorite", "Audio", "Night", "Mail"][i]}
            disabled={!open}
            animate={{
              x: open ? -Math.cos(a) * 197 + "%" : "0%",
              y: open ? -Math.sin(a) * 197 + "%" : "0%",
              opacity: +open,
              scale: open ? 1 : 0.5,
            }}
            transition={
              reduce
                ? { duration: 0 }
                : { ...spring, delay: open ? i * 0.045 : 0 }
            }
            onClick={() => {
              choose(i);
              set(false);
            }}
          >
            <Item />
          </motion.button>
        );
      })}
      <motion.button
        aria-label="Tools"
        aria-expanded={open}
        onClick={() => set(!open)}
        animate={{ rotate: open ? 135 : 0 }}
        transition={spring}
      >
        {open ? <Plus /> : <Icon />}
      </motion.button>
    </div>
  );
}
