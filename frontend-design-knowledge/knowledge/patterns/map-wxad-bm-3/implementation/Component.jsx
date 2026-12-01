import React, { useState, useRef } from "react";
import Rotor from "./Rotor.jsx";
const defaults = { power: 220, damping: 24, maxDistance: 240, rebound: 0.2 };
const dimensions = {
  power: ["动量系数（ms）", 0, 800, 20],
  damping: ["阻尼", 5, 40, 1],
  maxDistance: ["最大惯性距离（deg）", 30, 360, 30],
  rebound: ["回弹系数", 0, 1, 0.1],
};
export default function RotorExperiment({ confounded = false }) {
  const [params, setParams] = useState(defaults),
    [baseline, setBaseline] = useState(defaults),
    [dimension, setDimension] = useState("power"),
    [logs, setLogs] = useState([]),
    [observation, setObservation] = useState(""),
    [round, setRound] = useState(1);
  const rotor = useRef(null);
  const changed = Object.keys(params).filter((k) => params[k] !== baseline[k]);
  function choose(key) {
    setDimension(key);
    if (!confounded) setParams({ ...baseline });
  }
  function record(r) {
    setLogs((v) =>
      [
        {
          round,
          changed: Object.keys(defaults).filter(
            (k) => r.parameters[k] !== baseline[k],
          ),
          parameters: { ...r.parameters },
          input: r.input,
          finalAngle: r.finalAngle,
          finalIndex: r.finalIndex,
          regrab: r.regrab,
          trajectory: r.trajectory,
          observation,
        },
        ...v,
      ].slice(0, 8),
    );
  }
  const [label, min, max, step] = dimensions[dimension];
  return (
    <section className="p2-rotor-config">
      <div className="p2-controls">
        <label>
          本轮唯一变量
          <select
            aria-label="本轮唯一变量"
            value={dimension}
            onChange={(e) => choose(e.target.value)}
          >
            {Object.entries(dimensions).map(([k, [n]]) => (
              <option key={k} value={k}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <label>
          {label}：{params[dimension]}
          <input
            aria-label={label}
            type="range"
            min={min}
            max={max}
            step={step}
            value={params[dimension]}
            onChange={(e) =>
              setParams((p) => ({ ...p, [dimension]: +e.target.value }))
            }
          />
        </label>
      </div>
      <div className="p2-controls">
        <button
          onClick={() => {
            setBaseline({ ...params });
            setRound((r) => r + 1);
            rotor.current.reset();
          }}
        >
          保存当前为基准
        </button>
        {confounded && (
          <button
            onClick={() =>
              setParams((p) => ({
                ...p,
                power: Math.min(800, p.power + 200),
                damping: 8,
                maxDistance: 360,
                rebound: 0.9,
              }))
            }
          >
            同时改变多个参数
          </button>
        )}
        <button
          onClick={() => {
            setParams(defaults);
            setBaseline(defaults);
            setLogs([]);
            setRound(1);
            rotor.current.reset();
          }}
        >
          重新开始实验
        </button>
      </div>
      <p className="p2-note">
        {confounded
          ? "反例允许同时改变多个维度，无法归因。"
          : "切换本轮变量会将其他值恢复为基准。用相同方向和速度重放，勿同时改多个参数。"}
        参数按每次释放时快照固定，调整影响下一轮输入。变化字段：
        <strong data-changed>{changed.join(", ") || "无"}</strong>
      </p>
      <p>
        <code>{JSON.stringify(params)}</code>
      </p>
      <Rotor ref={rotor} {...params} onTrial={record} />
      <label>
        实际观察（由操作者填写）
        <textarea
          value={observation}
          onChange={(e) => setObservation(e.target.value)}
          placeholder="例如：同样慢拖，落点更远；不要只写更丝滑"
        />
      </label>
      <button
        onClick={() =>
          setLogs((x) => x.map((r, i) => (i === 0 ? { ...r, observation } : r)))
        }
      >
        为最近实验记录观察
      </button>
      <ol className="p2-experiment-log">
        {logs.map((r, i) => (
          <li key={i}>
            轮次 {r.round} · 输入 {r.input} · 变化{" "}
            {r.changed.join(",") || "基准"} · 落点 {r.finalAngle.toFixed(1)}° /
            作品 {r.finalIndex + 1} · 重抓 {String(r.regrab)} · 轨迹{" "}
            {r.trajectory.length} 点 · {r.observation || "尚无人工观察"}
          </li>
        ))}
      </ol>
    </section>
  );
}
