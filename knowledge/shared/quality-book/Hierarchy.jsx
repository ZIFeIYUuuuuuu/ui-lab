import Button from "@mui/material/Button";
import React, { useLayoutEffect, useRef, useState } from "react";
import "./hierarchy.css";

const draft = "第 4 期 · 首次校对";
const notes = "周二复核纸张规格和版次编号。";

export function TaskImportance({ avoid }) {
  const [task, setTask] = useState("校对");
  const items = [
    ["校对", "3 处版式待确认", "内页二、三、五"],
    ["交付", "16:30 前交付", "今天送至印刷工坊"],
  ];
  return (
    <>
      <div className="fn-row" role="group" aria-label="工作台任务">
        {items.map(([name]) => (
          <button
            key={name}
            type="button"
            aria-pressed={task === name}
            onClick={() => setTask(name)}
          >
            {name}任务
          </button>
        ))}
      </div>
      <div className="fn-paper qh-metrics">
        {items.map(([name, status, label]) => (
          <section
            key={name}
            className="qh-metric"
            data-prominent={avoid || task === name}
          >
            <strong>{status}</strong>
            <span>{label}</span>
          </section>
        ))}
      </div>
      <output>当前任务 · {task}</output>
    </>
  );
}

export function WeightAtSize({ avoid }) {
  const [font, setFont] = useState(18);
  return (
    <>
      <label>
        标题尺寸 {font}px{" "}
        <input
          type="range"
          min="16"
          max="32"
          value={font}
          onChange={(e) => setFont(+e.target.value)}
        />
      </label>
      <div className="fn-paper qh-weight">
        <strong style={{ fontSize: font, fontWeight: avoid ? 450 : 700 }}>
          操作已准备好
        </strong>
        <p
          style={{
            fontSize: avoid ? font : 16,
            color: avoid ? "inherit" : "#4a6257",
          }}
        >
          已预留纸张和装订所需时间。
        </p>
      </div>
      <output>
        标题 {font}px / {avoid ? 450 : 700} · 说明 {avoid ? font : 16}px
      </output>
    </>
  );
}

export function Deemphasis({ avoid }) {
  const [show, setShow] = useState(false);
  return (
    <div className="fn-paper qh-deemphasis" data-overloaded={avoid}>
      <span className="qh-context">印刷工坊 / 近三天</span>
      <h3>工单还差 1 项审批</h3>
      <p className="qh-context">这项审批完成后可以安排机器。</p>
      <button
        type="button"
        onClick={() => setShow((value) => !value)}
        aria-expanded={show}
      >
        {show ? "收起背景" : "查看背景"}
      </button>
      {show && (
        <p className="qh-context">
          {draft}。{notes}
        </p>
      )}
    </div>
  );
}

export function ActionStage({ avoid }) {
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState("校样尚未印刷");
  function advance() {
    if (step) setStatus("印刷任务已提交");
    setStep((current) => 1 - current);
  }
  return (
    <div className="fn-paper qh-toolbar">
      <h3>{step ? "确认印刷 300 份？" : "夏季校样已就绪"}</h3>
      <div className="fn-row">
        <Action
          priority={avoid ? "primary" : "quiet"}
          onClick={() => setStep(0)}
        >
          {step ? "返回校样" : "查看稿件"}
        </Action>
        <Action
          priority={avoid && step ? "quiet" : "primary"}
          onClick={advance}
        >
          {step ? "确认印刷" : "开始配置"}
        </Action>
      </div>
      <output role="status">{status}</output>
    </div>
  );
}

function Action({ priority, children, ...props }) {
  return (
    <button
      type="button"
      className="qh-action"
      data-priority={priority}
      {...props}
    >
      {children}
    </button>
  );
}

export function FocusedHierarchy({ avoid }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <section className="fn-paper qh-pattern">
      <span className={avoid ? "qh-note qh-dense" : "qh-note"}>{draft}</span>
      <h3>装帧评审待签字</h3>
      <p>决定布面和纸面的结合方式。</p>
      <div className="fn-row">
        <Action
          priority="primary"
          onClick={() => setExpanded((open) => !open)}
          aria-expanded={expanded}
        >
          看签字条件
        </Action>
        <Action
          priority={avoid ? "primary" : "quiet"}
          onClick={() => setExpanded(false)}
        >
          收起条件
        </Action>
      </div>
      {expanded && <p className="qh-note">书脊油墨需在翻折后依旧清晰。</p>}
    </section>
  );
}

export function PrimaryActionInspection({ avoid }) {
  const section = useRef(null);
  const [count, setCount] = useState(null);
  const [alternate, setAlternate] = useState(false);
  useLayoutEffect(() => setCount(null), [alternate]);
  function inspect() {
    const buttons = [...section.current.querySelectorAll("[data-priority]")];
    const dominant = getComputedStyle(buttons[0]).backgroundColor;
    setCount(
      buttons.filter(
        (button) =>
          !button.disabled &&
          getComputedStyle(button).backgroundColor === dominant,
      ).length,
    );
  }
  return (
    <>
      <div className="fn-controls">
        <label>
          <input
            type="checkbox"
            checked={alternate}
            onChange={(e) => setAlternate(e.target.checked)}
          />
          最后校对阶段
        </label>
        <button type="button" onClick={inspect}>
          检查强调位
        </button>
      </div>
      <div className="fn-paper qh-toolbar" ref={section}>
        <h3>{alternate ? "可交付" : "准备校样"}</h3>
        <div className="fn-row">
          <Action priority="primary" onClick={inspect}>
            {alternate ? "交付印本" : "送审"}
          </Action>
          <Action priority={avoid ? "primary" : "quiet"} onClick={inspect}>
            导出明细
          </Action>
          <Action priority="quiet" disabled>
            发送纸样
          </Action>
        </div>
      </div>
      <output aria-live="polite">
        {count === null ? "等待检查" : `${count} 个可用动作使用主按钮底色`}
      </output>
    </>
  );
}

export function ButtonSystem({ avoid }) {
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState("有一项排版更改");
  return (
    <div className="fn-paper qh-toolbar">
      <h3>{confirming ? "保存更改？" : "初次校样"}</h3>
      <div className="fn-row">
        <Button
          variant="contained"
          data-priority="primary"
          onClick={() => {
            if (confirming) setResult("更改已保存");
            setConfirming(!confirming);
          }}
        >
          {confirming ? "确认保存" : "保存更改"}
        </Button>
        <Action
          priority={avoid ? "primary" : "secondary"}
          onClick={() => {
            setResult(confirming ? "保留在草稿" : "已显示预检结果");
            setConfirming(false);
          }}
        >
          {confirming ? "保留草稿" : "预检"}
        </Action>
        <Action
          priority={avoid ? "primary" : "quiet"}
          onClick={() => setResult(notes)}
        >
          校样说明
        </Action>
      </div>
      <output role="status">{result}</output>
    </div>
  );
}
