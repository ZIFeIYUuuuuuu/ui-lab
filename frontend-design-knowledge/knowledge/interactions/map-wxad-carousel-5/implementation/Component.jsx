import React, { useState } from "react";
import Rotor from "../../../patterns/map-wxad-bm-3/implementation/Rotor.jsx";
import "./styles.css";
export default function LandingBounce({ excessive = false }) {
  const [strength, setStrength] = useState("light"),
    [frequency, setFrequency] = useState("single"),
    [log, setLog] = useState([]);
  const rebound = excessive
    ? 1
    : frequency === "frequent"
      ? 0
      : strength === "none"
        ? 0
        : strength === "light"
          ? 0.2
          : 0.9;
  return (
    <section className="p2-bounce">
      <div className="p2-controls">
        <label>
          确认方式
          <select
            aria-label="确认方式"
            value={strength}
            onChange={(e) => setStrength(e.target.value)}
          >
            <option value="none">正常吸附，无回弹</option>
            <option value="light">轻度回弹</option>
            <option value="strong">强回弹实验</option>
          </select>
        </label>
        <label>
          操作频率
          <select
            aria-label="操作频率"
            value={frequency}
            onChange={(e) => setFrequency(e.target.value)}
          >
            <option value="single">慢速单次</option>
            <option value="frequent">快速连续</option>
          </select>
        </label>
      </div>
      <p className="p2-note">
        下一次收尾回弹 {rebound}，阻尼 {excessive ? 9 : 24}。
        {excessive
          ? "反例在快速连续选择时也保持大幅回弹。"
          : "高频模式取消收尾回弹。可在动画未完时重新拖动或点击下一项。"}
      </p>
      <Rotor
        power={160}
        rebound={rebound}
        damping={excessive ? 9 : 24}
        onTrial={(r) => setLog((x) => [r, ...x].slice(0, 5))}
      />
      <ul className="p2-experiment-log">
        {log.map((r, i) => (
          <li key={i}>
            最终 {r.finalAngle.toFixed(1)}° · 重抓 {String(r.regrab)} · 回弹{" "}
            {r.parameters.rebound} · {r.trajectory.length} 个真实轨迹采样
          </li>
        ))}
      </ul>
    </section>
  );
}
