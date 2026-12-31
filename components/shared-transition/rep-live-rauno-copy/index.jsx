import React, { useState, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import hills from "./assets/hills.jpg";
import "./style.css";

export default function CopyPaste({ src = hills, alt = "Hazy ridgelines", onPaste }) {
  const [phase, setPhase] = useState("empty");
  const [position, setPosition] = useState({ left: 32, top: 48 });
  const board = useRef(null);
  const reduced = useReducedMotion();
  const carrying = phase === "carrying";
  const pasted = phase === "pasted";
  function follow(event) {
    const bounds = board.current.getBoundingClientRect();
    setPosition({
      left: Math.min(92, Math.max(0, ((event.clientX - bounds.left + 14) * 100) / bounds.width)),
      top: Math.min(84, Math.max(0, ((event.clientY - bounds.top + 14) * 100) / bounds.height)),
    });
  }
  function copy(event) {
    if (event.detail) follow(event);
    else setPosition({ left: 47, top: 42 });
    setPhase("carrying");
  }
  function paste() {
    if (!carrying) return;
    setPhase("pasted");
    onPaste?.(src);
  }
  const destination = { left: "52.5%", top: "0%", width: "47.5%", height: "100%", opacity: 1 };
  const preview = {
    left: position.left + "%",
    top: position.top + "%",
    width: "6.35%",
    height: "13.4%",
    opacity: 1,
  };
  return (
    <div
      ref={board}
      className="picture-copy"
      data-phase={phase}
      onPointerMove={(event) => {
        if (carrying && !reduced) follow(event);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && phase !== "empty") {
          event.preventDefault();
          setPhase("empty");
        }
      }}
    >
      <button aria-label="Copy picture" title="Copy picture" onClick={copy}>
        <img draggable={false} src={src} alt={alt} />
      </button>
      <button
        aria-label="Paste picture"
        title="Paste picture"
        aria-disabled={!carrying}
        onClick={paste}
      />
      {phase !== "empty" && (
        <motion.img
          className="copy-proxy"
          src={src}
          alt=""
          draggable={false}
          initial={{ left: "0%", top: "0%", width: "47.5%", height: "100%", opacity: 0 }}
          animate={pasted ? destination : preview}
          transition={
            reduced
              ? { duration: 0 }
              : pasted
                ? { type: "spring", stiffness: 130, damping: 22 }
                : {
                    left: { type: "spring", stiffness: 460, damping: 35 },
                    top: { type: "spring", stiffness: 460, damping: 35 },
                    default: { duration: 0.42, ease: [0.2, 0.72, 0.2, 1] },
                  }
          }
        />
      )}
      <span role="status">
        {pasted ? "Picture pasted" : carrying ? "Picture copied. Choose the empty area to paste." : ""}
      </span>
    </div>
  );
}
