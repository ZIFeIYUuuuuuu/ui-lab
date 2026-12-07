import { useDrag } from "@use-gesture/react";
import * as ShadowSlider from "@radix-ui/react-slider";
import SpeedDialAction from "@mui/material/SpeedDialAction";
import SpeedDial from "@mui/material/SpeedDial";
import React, { useRef, useState } from "react";
import "./depth.css";

export function LightDirection({ avoid }) {
  const [side, setSide] = useState("left");
  const x = side === "left" ? 1 : -1;
  return (
    <>
      <label>
        环境光来自{" "}
        <select value={side} onChange={(e) => setSide(e.target.value)}>
          <option value="left">左上</option>
          <option value="right">右上</option>
        </select>
      </label>
      <div
        className="qdepth-board"
        style={{ "--light-x": x, "--recess-x": avoid ? -x : x }}
      >
        <div className="qdepth-lip">突出面</div>
        <div className="qdepth-well">嵌入面</div>
      </div>
      <output>环境光 · {side === "left" ? "左上" : "右上"}方</output>
    </>
  );
}

const levels = {
  flat: ["平铺", 0, 0, "none"],
  action: ["控件", 1, 1, "0 1px 3px #234d3b40"],
  layer: ["浮层", 2, 8, "0 2px 4px #234d3b24, 0 8px 18px #234d3b35"],
};

export function ElevationInspection({ avoid }) {
  const [level, setLevel] = useState("action");
  const [label, z, lift, shadow] = levels[level];
  return (
    <>
      <SpeedDial
        ariaLabel="表面的职责"
        direction="right"
        icon={<span>层</span>}
      >
        {Object.entries(levels).map(([key, [name]]) => (
          <SpeedDialAction
            key={key}
            icon={<small>{name}</small>}
            slotProps={{ tooltip: { title: name } }}
            onClick={() => setLevel(key)}
          />
        ))}
      </SpeedDial>
      <div className="qdepth-board qdepth-height">
        <div className="qdepth-base">承托表面</div>
        <div
          className="qdepth-flier"
          style={{
            zIndex: z,
            transform: `translateY(-${lift}px)`,
            boxShadow: avoid ? levels.action[3] : shadow,
          }}
        >
          {label}
        </div>
      </div>
      <output>
        表面：{label} · 规则层级 {z}
      </output>
    </>
  );
}

export function TwoShadows({ avoid }) {
  const [contact, setContact] = useState(true),
    [ambient, setAmbient] = useState(true);
  const shadows = [];
  if (contact)
    shadows.push(avoid ? "0 2px 6px #24433650" : "0 1px 2px #152d2359");
  if (ambient)
    shadows.push(avoid ? "0 2px 6px #24433650" : "0 9px 18px #24433630");
  return (
    <>
      <div className="fn-controls">
        <label>
          接触阴影
          <ShadowSlider.Root
            aria-label="接触阴影"
            min={0}
            max={1}
            value={[Number(contact)]}
            onValueChange={([v]) => setContact(Boolean(v))}
            style={{
              display: "flex",
              alignItems: "center",
              width: 120,
              height: 30,
            }}
          >
            <ShadowSlider.Track
              style={{ width: "100%", height: 4, background: "#879d8e" }}
            />
            <ShadowSlider.Thumb
              style={{
                display: "block",
                width: 16,
                height: 16,
                borderRadius: "50%",
                background: "#28513b",
              }}
            />
          </ShadowSlider.Root>
        </label>
        <label>
          <input
            type="checkbox"
            checked={ambient}
            onChange={(e) => setAmbient(e.target.checked)}
          />
          扩散阴影
        </label>
      </div>
      <div className="qdepth-board">
        <div
          className="qdepth-folio"
          style={{ boxShadow: shadows.join(",") || "none" }}
        >
          松纹发行图
        </div>
      </div>
      <output>
        {Number(contact) + Number(ambient)} 层 ·{" "}
        {avoid ? "同一扩散半径" : "2px 接触 / 18px 扩散"}
      </output>
    </>
  );
}

export function RaisedControl({ avoid }) {
  const [held, setHeld] = useState(false);
  return (
    <>
      <div className="qdepth-board">
        <button
          type="button"
          aria-pressed={held}
          className="qdepth-push"
          data-fixed={avoid}
          onClick={() => setHeld((x) => !x)}
        >
          {held ? "解除压印" : "模拟压印"}
        </button>
      </div>
      <output>{held ? "印模保持嵌入状态" : "印模抬起"}</output>
    </>
  );
}

export function SurfaceLadder({ avoid }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((x) => !x)}
      >
        {open ? "关闭导出信息" : "查看导出信息"}
      </button>
      <div className="qdepth-board qdepth-height">
        <div className="qdepth-base">导出记录 / 校样 04</div>
        {open && (
          <section className="qdepth-overlay" data-separation={!avoid}>
            <strong>导出信息</strong>
            <p>已选择矢量页面；纸张目标 A5。</p>
            <button type="button" onClick={() => setOpen(false)}>
              完成核对
            </button>
          </section>
        )}
      </div>
    </>
  );
}

export function DepthScaleInspection({ avoid }) {
  const refs = useRef([]);
  const [distinct, setDistinct] = useState(null);
  const [dark, setDark] = useState(false);
  function measure() {
    setDistinct(
      new Set(refs.current.map((el) => getComputedStyle(el).boxShadow)).size,
    );
  }
  return (
    <>
      <div className="fn-controls">
        <button type="button" onClick={measure}>
          读取三层投影
        </button>
        <label>
          <input
            type="checkbox"
            checked={dark}
            onChange={(e) => {
              setDark(e.target.checked);
              setDistinct(null);
            }}
          />
          深色承托面
        </label>
      </div>
      <div className="qdepth-board" data-dark={dark}>
        {Object.entries(levels).map(([key, [label, , , shadow]], i) => (
          <div
            key={key}
            ref={(el) => {
              refs.current[i] = el;
            }}
            className="qdepth-folio"
            style={{ boxShadow: avoid ? levels.action[3] : shadow }}
          >
            {label}
          </div>
        ))}
      </div>
      <output>
        {distinct === null ? "等待读取实际样式" : `侦测到 ${distinct} 种投影值`}
      </output>
    </>
  );
}

export function CrossBoundary({ avoid }) {
  const [joined, setJoined] = useState(true);
  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={joined}
          onChange={(e) => setJoined(e.target.checked)}
        />
        将新一卷连接成连续封面
      </label>
      <div className="qdepth-cross" data-joined={joined && !avoid}>
        <div className="qdepth-banner">印刷纪事 / 一卷到六卷</div>
        <div className="qdepth-badge">卷 07 · 归档</div>
      </div>
      <output>
        {joined && !avoid ? "新卷跨过上下边界" : "新卷完全位于内容区"}
      </output>
    </>
  );
}

export function LayeredIdentity({ avoid }) {
  const [selected, setSelected] = useState("封面");
  const drag = useDrag(
    ({ last, movement: [x] }) => {
      if (last && Math.abs(x) > 15) setSelected(x > 0 ? "锁线" : "裁边");
    },
    { axis: "x" },
  );
  return (
    <>
      <div
        {...drag()}
        tabIndex={0}
        style={{
          touchAction: "pan-y",
          cursor: "grab",
          border: "1px dashed",
          padding: 12,
        }}
      >
        左右拖动证稿签以更换前景层
      </div>
      <label>
        证稿签{" "}
        <select value={selected} onChange={(e) => setSelected(e.target.value)}>
          <option>封面</option>
          <option>裁边</option>
          <option>锁线</option>
        </select>
      </label>
      <div className="qdepth-card-layout" data-disjoint={avoid}>
        <div className="qdepth-folio">
          样本 · 3 号印次
          <br />
          <small>预计 5 月归档</small>
        </div>
        <div className="qdepth-ticket" role="status">
          已选择 · {selected}
        </div>
      </div>
    </>
  );
}
