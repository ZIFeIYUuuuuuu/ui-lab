import React, { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion, MotionConfig } from "motion/react";
import "./styles.css";
export default function Index() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="sk-tempo-wheel">
        <View />
      </div>
    </MotionConfig>
  );
}
function View() {
  const [bpm, set] = useState(112),
    v = useRef(0),
    frame = useRef(),
    reduce = useReducedMotion();
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  function move(delta) {
    set((x) => Math.min(244, Math.max(36, x + delta)));
  }
  function settle() {
    if (!reduce && Math.abs(v.current) > 0.03) {
      move((v.current *= 0.91));
      frame.current = requestAnimationFrame(settle);
    } else set((x) => Math.round(Math.max(40, Math.min(240, x))));
  }
  return (
    <section>
      <small>
        <i style={{ animationDuration: 60 / bpm + "s" }} />
        　TEMPO
      </small>
      <strong>{Math.round(bpm)}</strong>BPM
      <div
        role="slider"
        aria-label="Tempo"
        aria-valuenow={Math.round(bpm)}
        aria-valuemin={40}
        aria-valuemax={240}
        tabIndex={0}
        onKeyDown={(e) =>
          set((x) =>
            Math.max(
              40,
              Math.min(
                240,
                x +
                  (e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0),
              ),
            ),
          )
        }
        onWheel={(e) =>
          set((x) => Math.max(40, Math.min(240, x + Math.sign(e.deltaY))))
        }
        onPointerDown={(e) => {
          cancelAnimationFrame(frame.current);
          e.currentTarget.setPointerCapture(e.pointerId);
          v.current = 0;
        }}
        onPointerMove={(e) =>
          e.buttons && move((v.current = -e.movementX / 10))
        }
        onPointerUp={settle}
        onPointerCancel={settle}
      >
        {Array.from({ length: 201 }, (_, i) => (
          <span
            key={i}
            style={{ transform: "translateX(" + (i + 40 - bpm) * 10 + "px)" }}
          >
            {i % 10 ? "" : i + 40}
          </span>
        ))}
      </div>
    </section>
  );
}
