import { ToggleButtonGroup, ToggleButton } from "react-aria-components";
import React, { useState } from "react";
import "./color.css";

const marks = { 已通过: "✓", 需修改: "!", 待校对: "…" };
const tones = { 已通过: "ok", 需修改: "fix", 待校对: "draft" };

function GraySwitch({ gray, setGray }) {
  return (
    <label className="q-state-switch">
      <input
        type="checkbox"
        checked={gray}
        onChange={(event) => setGray(event.target.checked)}
      />{" "}
      灰度查看
    </label>
  );
}

export function RedundantSignal({ avoid }) {
  const [gray, setGray] = useState(false);
  const [result, setResult] = useState("待校对");
  const [paper, setPaper] = useState("");
  return (
    <>
      <GraySwitch gray={gray} setGray={setGray} />
      <div className={gray ? "q-state-gray" : ""}>
        <div className="q-state-badge" data-tone={tones[result]} role="status">
          {avoid ? (
            "状态"
          ) : (
            <>
              <span aria-hidden="true">{marks[result]}</span> {result}
            </>
          )}
        </div>
      </div>
      <div className="q-state-actions">
        <button
          type="button"
          onClick={() => {
            setPaper("彩色封面");
            setResult("已通过");
          }}
        >
          通过封面
        </button>
        <button
          type="button"
          onClick={() => {
            setPaper("目录页");
            setResult("需修改");
          }}
        >
          退回目录
        </button>
      </div>
      <output>当前处理：{paper || "尚未选择校样"}</output>
    </>
  );
}

export function PaletteStateReview({ avoid }) {
  const [gray, setGray] = useState(false);
  const [role, setRole] = useState("结果");
  const roles = { 结果: "已通过", 警示: "需修改", 辅助: "待校对" };
  return (
    <>
      <ToggleButtonGroup
        aria-label="核查状态角色"
        selectionMode="single"
        disallowEmptySelection
        selectedKeys={[role]}
        onSelectionChange={(keys) => setRole([...keys][0])}
      >
        {Object.keys(roles).map((name) => (
          <ToggleButton id={name} key={name}>
            {name}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      <GraySwitch gray={gray} setGray={setGray} />
      <div className={gray ? "q-state-gray" : ""}>
        {Object.entries(roles).map(([name, result]) => (
          <div
            key={name}
            className="q-state-test-row"
            data-sampled={name === role}
          >
            <strong>{name}</strong>
            <span
              className="q-state-badge"
              data-tone={avoid ? "ok" : tones[result]}
            >
              {avoid ? (
                "状态"
              ) : (
                <>
                  <span aria-hidden="true">{marks[result]}</span> {result}
                </>
              )}
            </span>
          </div>
        ))}
      </div>
      <output>
        {avoid
          ? "角色都映射到已通过的色阶"
          : "核查 " + role + "的色阶、字样与形状"}
      </output>
    </>
  );
}

const links = [
  ["list", "资料目录", "本周新增三份印刷记录。"],
  ["paper", "纸样记录", "可以审核 A4、A5 与加厚纸样。"],
  ["history", "版本历史", "最近一次交付在周四。"],
];

function useHashNavigation(defaultPage) {
  const [current, setCurrent] = useState(defaultPage);
  return {
    current,
    activate: (event, destination) => {
      event.preventDefault();
      setCurrent(destination);
    },
  };
}

export function CurrentNavAudit({ avoid }) {
  const [gray, setGray] = useState(false);
  const { current, activate } = useHashNavigation("list");
  const currentInfo = links.find(([id]) => current === id);
  return (
    <>
      <GraySwitch gray={gray} setGray={setGray} />
      <nav
        className={gray ? "q-state-nav q-state-gray" : "q-state-nav"}
        aria-label="印刷档案"
      >
        {links.map(([id, name]) => (
          <a
            key={id}
            href={"#" + id}
            data-selected={current === id}
            aria-current={!avoid && current === id ? "page" : undefined}
            data-mode={avoid ? "color" : "mixed"}
            onClick={(event) => activate(event, id)}
          >
            <span aria-hidden="true">
              {!avoid && current === id ? "▸" : ""}
            </span>
            {name}
          </a>
        ))}
      </nav>
      <div className="q-color-surface">
        <strong>{currentInfo[1]}</strong>
        {currentInfo[2]}
      </div>
    </>
  );
}

export function NavigationStates({ avoid }) {
  const [compact, setCompact] = useState(false);
  const { current, activate } = useHashNavigation("history");
  const currentInfo = links.find(([id]) => current === id);
  return (
    <>
      <label className="q-state-switch">
        <input
          type="checkbox"
          checked={compact}
          onChange={(event) => setCompact(event.target.checked)}
        />{" "}
        紧凑导航
      </label>
      <nav
        className="q-state-nav"
        data-compact={compact}
        aria-label="出版工作台"
      >
        {links.map(([id, name]) => (
          <a
            key={id}
            href={"#" + id}
            data-selected={current === id}
            data-mode={avoid ? "merged" : "mixed"}
            aria-current={!avoid && current === id ? "page" : undefined}
            onClick={(event) => activate(event, id)}
          >
            <span aria-hidden="true">
              {!avoid && current === id ? "▸" : ""}
            </span>
            {name}
          </a>
        ))}
      </nav>
      <output>页面：{currentInfo[1]}</output>
    </>
  );
}
