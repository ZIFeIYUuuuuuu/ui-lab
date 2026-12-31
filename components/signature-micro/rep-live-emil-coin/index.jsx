import React, { useState } from "react";
import { useReducedMotion } from "motion/react";
import "./style.css";

export default function CoinFlip({ front = "$", back = "€", seconds = 2 }) {
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  return (
    <button
      type="button"
      className="coin-flip"
      aria-label={reduced ? "Turn coin over" : paused ? "Resume spin" : "Pause spin"}
      onClick={() => setPaused(!paused)}
    >
      <span
        className="coin-turn"
        style={{
          animationDuration: seconds + "s",
          animationPlayState: paused ? "paused" : "running",
          transform: reduced && paused ? "rotateY(180deg)" : undefined,
        }}
      >
        {Array.from({ length: 7 }, (_, index) => (
          <span
            key={index}
            className="coin-edge"
            style={{ transform: "translateZ(" + (index - 3) + "px)" }}
          />
        ))}
        <span className="coin-face">{front}</span>
        <span className="coin-face coin-reverse">{back}</span>
      </span>
    </button>
  );
}
