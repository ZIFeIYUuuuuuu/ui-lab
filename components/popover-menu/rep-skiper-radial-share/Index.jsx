import React, { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion, MotionConfig } from "motion/react";
import "./styles.css";
import {
  Mail,
  Send,
  MessageCircle,
  Link2,
  QrCode,
  X,
  Share2,
} from "lucide-react";
export default function Index() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="sk-radial-share">
        <View />
      </div>
    </MotionConfig>
  );
}
function View() {
  const [open, toggle] = useState(false),
    [name, set] = useState("Share");
  return (
    <section>
      {[Mail, Send, MessageCircle, Link2, QrCode].map((Icon, i) => {
        const a = (i * Math.PI) / 4,
          label = ["Email", "Telegram", "Message", "Link", "QR code"][i];
        return (
          <motion.button
            key={label}
            aria-label={label}
            disabled={!open}
            animate={{
              x: open ? -114 * Math.cos(a) : 0,
              y: open ? -114 * Math.sin(a) : 0,
              opacity: +open,
              scale: open ? 1 : 0.45,
            }}
            transition={{
              type: "spring",
              stiffness: 350,
              damping: 19,
              delay: open ? i * 0.04 : 0,
            }}
            onClick={() => {
              set(label);
              toggle(false);
            }}
          >
            <Icon size={21} />
          </motion.button>
        );
      })}
      <button
        aria-expanded={open}
        aria-label="Share"
        onClick={() => toggle(!open)}
      >
        {open ? <X /> : <Share2 />}
      </button>
      <small>{open ? "Choose channel" : name}</small>
    </section>
  );
}
