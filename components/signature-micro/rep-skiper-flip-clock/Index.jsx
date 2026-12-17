import React, { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion, MotionConfig } from "motion/react";
import "./styles.css";
export default function Index() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="sk-flip-clock">
        <View />
      </div>
    </MotionConfig>
  );
}
function View() {
  const [time, set] = useState(() => Math.floor(Date.now() / 1000)),
    [extra, step] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => set(Math.floor(Date.now() / 1000)), 200);
    return () => clearInterval(timer);
  }, []);
  function display(t) {
    return new Date(t * 1000).toTimeString().slice(0, 8);
  }
  const current = display(time + extra),
    prev = display(time + extra - 1);
  return (
    <>
      <button onClick={() => step((x) => x + 1)} aria-label={current}>
        {[...current].map((c, i) =>
          c === ":" ? (
            <em key={i}>:</em>
          ) : (
            <span key={i}>
              <b>{c}</b>
              {prev[i] !== c && (
                <React.Fragment key={time + extra}>
                  <i>{prev[i]}</i>
                  <u>{prev[i]}</u>
                  <strong>{c}</strong>
                </React.Fragment>
              )}
            </span>
          ),
        )}
      </button>
      <small>LOCAL TIME　 /　 +1s ON TAP</small>
    </>
  );
}
