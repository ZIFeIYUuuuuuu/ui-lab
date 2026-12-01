import React, { useState } from "react";
import "./styles.css";
export default function Component({ avoid = false }) {
  const [mode, setMode] = useState("进入"),
    [right, setRight] = useState(false);
  const easing = avoid
    ? "ease-in"
    : mode === "进入"
      ? "ease-out"
      : "ease-in-out";
  return (
    <section className="fn-lab" aria-label="在同一距离和时长下切换运动场景">
      <label>
        场景{" "}
        <select value={mode} onChange={(e) => setMode(e.target.value)}>
          <option>进入</option>
          <option>在场位移</option>
        </select>
      </label>
      <button onClick={() => setRight(!right)}>往返</button>
      <div style={{ height: 48, background: "#dbe5db", position: "relative" }}>
        <div
          style={{
            position: "absolute",
            left: right ? "72%" : "0%",
            width: "28%",
            height: "100%",
            background: "#275644",
            transition: "left 320ms " + easing,
          }}
        />
      </div>
      <output>{easing} · 320ms</output>
    </section>
  );
}
