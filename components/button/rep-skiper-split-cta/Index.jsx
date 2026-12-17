import React, { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion, MotionConfig } from "motion/react";
import "./styles.css";
export default function Index() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="sk-split-cta">
        <View />
      </div>
    </MotionConfig>
  );
}
function View() {
  return (
    <button>
      {Array.from("Get in touch").map((c, i) => (
        <span key={i}>
          <b style={{ transitionDelay: i * 18 + "ms" }} data-char={c}>
            {c}
          </b>
        </span>
      ))}
      <i>
        <em>↗</em>
      </i>
    </button>
  );
}
