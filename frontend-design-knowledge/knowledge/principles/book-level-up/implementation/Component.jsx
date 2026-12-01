import React, { useState } from "react";
import "./styles.css";
export default function Component({ avoid = false }) {
  const [leading, setLeading] = useState(1.15),
    [tracking, setTracking] = useState(0),
    [shadow, setShadow] = useState(0),
    [tint, setTint] = useState(false);
  function card(ref) {
    return (
      <div
        className="fn-paper"
        style={{
          flex: "1 1 125px",
          background: !ref && tint ? "#e2eddd" : "white",
          lineHeight: ref ? 1.65 : leading,
          letterSpacing: (ref ? 0.5 : tracking) + "px",
          boxShadow: "0 3px " + (ref ? 9 : shadow) + "px #23392e44",
        }}
      >
        <b>五月印记</b>
        <div>
          活字排印
          <br />
          装订与书脊
        </div>
      </div>
    );
  }
  return (
    <section className="fn-lab" aria-label="独立重建卡片，再与参照比较">
      <div className="fn-row">
        {card(true)}
        {card(false)}
      </div>
      {avoid ? (
        <label>
          <input
            type="checkbox"
            checked={tint}
            onChange={(e) => setTint(e.target.checked)}
          />
          调整底色
        </label>
      ) : (
        <div>
          <label>
            行高{" "}
            <input
              type="range"
              min="1"
              max="2"
              step=".05"
              value={leading}
              onChange={(e) => setLeading(+e.target.value)}
            />
          </label>
          <label>
            字距{" "}
            <input
              type="range"
              min="0"
              max="2"
              step=".1"
              value={tracking}
              onChange={(e) => setTracking(+e.target.value)}
            />
          </label>
          <label>
            影宽{" "}
            <input
              type="range"
              min="0"
              max="16"
              value={shadow}
              onChange={(e) => setShadow(+e.target.value)}
            />
          </label>
        </div>
      )}
    </section>
  );
}
