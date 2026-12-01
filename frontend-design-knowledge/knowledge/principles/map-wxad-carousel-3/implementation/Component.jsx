import React, { useState } from "react";
import Rotor from "../../../patterns/map-wxad-bm-3/implementation/Rotor.jsx";
import "./styles.css";
export default function ReleaseInertia({ fixedTravel = false }) {
  const [power, setPower] = useState(220),
    [precision, setPrecision] = useState(false),
    [records, setRecords] = useState([]);
  const speedMax = Math.max(
    0.1,
    ...records.map((r) => Math.abs(r.speedDegPerMs || 0)),
  );
  return (
    <section className="p2-inertia">
      <div className="p2-controls">
        <label>
          惯性系数 {power}ms
          <input
            type="range"
            aria-label="惯性系数"
            min="0"
            max="800"
            step="20"
            value={power}
            onChange={(e) => setPower(+e.target.value)}
          />
        </label>
        <label>
          <input
            type="checkbox"
            checked={precision}
            onChange={(e) => setPrecision(e.target.checked)}
          />
          精确选择：最多额外一项
        </label>
      </div>
      <p className="p2-note">
        先慢拖，再快甩，观察释放速度和惯性距离。收尾中可以重抓。
        {fixedTravel
          ? "反例忽略速度，固定移动 90°，重抓跳到旧目标；精确选择也不限制。"
          : "速度单位 deg/ms，惯性距离=速度×系数(ms)，最后吸附到 30° 停点。"}
      </p>
      <Rotor
        power={power}
        precision={precision}
        fixedDistance={fixedTravel}
        jumpOnRegrab={fixedTravel}
        onTrial={(r) => setRecords((x) => [r, ...x].slice(0, 8))}
      />
      <svg
        className="p2-speed-distance"
        viewBox="0 0 340 150"
        role="img"
        aria-label="速度与惯性距离：真实释放样本"
      >
        <path d="M35 15 V120 H325" fill="none" stroke="#9bb4a4" />
        <text x="40" y="13">
          惯性距离（deg）
        </text>
        <text x="140" y="145">
          释放速度（deg/ms）
        </text>
        {records.map((r, i) => (
          <circle
            key={i}
            cx={35 + (Math.abs(r.speedDegPerMs || 0) / speedMax) * 275}
            cy={120 - (Math.abs(r.inertiaDistance || 0) / 240) * 95}
            r="4"
            fill="#146451"
          >
            <title>{`实测速度 ${r.speedDegPerMs} deg/ms，惯性距离 ${r.inertiaDistance} deg`}</title>
          </circle>
        ))}
      </svg>
      <table className="p2-inertia-table">
        <caption>实际释放记录</caption>
        <thead>
          <tr>
            <th>速度 °/ms</th>
            <th>惯性 °</th>
            <th>预测 °</th>
            <th>最终 °</th>
          </tr>
        </thead>
        <tbody>
          {records.map((r, i) => (
            <tr key={i}>
              <td>{r.speedDegPerMs?.toFixed(4)}</td>
              <td>{r.inertiaDistance?.toFixed(1)}</td>
              <td>{r.predictedAngle?.toFixed(1)}</td>
              <td>{r.finalAngle?.toFixed(1)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
