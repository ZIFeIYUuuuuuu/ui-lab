import React, { useState, useRef, useId } from "react";
import "../../../shared/phase-two.css";
import "./styles.css";
export function decideMotion(input, reduced = false) {
  const unchanged = input.current === input.target;
  const immediate =
    reduced ||
    input.frequency === "high" ||
    unchanged ||
    input.intent === "precise";
  const duration = immediate
    ? 0
    : input.intent === "error"
      ? 180
      : input.target === "closed"
        ? 140
        : 220;
  const sign = input.direction === "top" || input.direction === "left" ? -1 : 1;
  const distance = input.element === "button" ? 4 : 12;
  const easing =
    input.target === "closed"
      ? "cubic-bezier(.4,0,1,1)"
      : "cubic-bezier(.2,.8,.2,1)";
  let frames =
    input.movement === "scale"
      ? [
          { opacity: 0.3, transform: "scale(.95)" },
          { opacity: 1, transform: "scale(1)" },
        ]
      : [
          {
            opacity: 0.3,
            transform: `translate${["left", "right"].includes(input.direction) ? "X" : "Y"}(${sign * distance}px)`,
          },
          { opacity: 1, transform: "translate(0,0)" },
        ];
  if (input.intent === "error")
    frames = [
      { transform: "translateX(0)" },
      { transform: "translateX(-4px)" },
      { transform: "translateX(4px)" },
      { transform: "translateX(0)" },
    ];
  if (input.target === "closed") frames = [...frames].reverse();
  return {
    duration,
    easing,
    frames,
    origin: {
      left: "left center",
      right: "right center",
      top: "center top",
      bottom: "center bottom",
    }[input.direction],
    rule: immediate
      ? "principle/frequent-actions"
      : input.intent === "error"
        ? "local/error-feedback"
        : "principle/functional-motion",
    reason: reduced
      ? "系统减少动态"
      : unchanged
        ? "状态未变化"
        : input.frequency === "high"
          ? "高频操作省略重复过渡"
          : input.intent === "precise"
            ? "精确输入优先即时反馈"
            : "用有方向的状态变化解释任务",
    limits: "这是当前任务的可检验建议；未覆盖的业务意图需要人工判断。",
  };
}
const fields = [
  [
    "intent",
    "交互意图",
    [
      ["locate", "解释空间"],
      ["error", "提示错误"],
      ["precise", "精确输入"],
    ],
  ],
  [
    "current",
    "当前状态",
    [
      ["closed", "关闭"],
      ["open", "打开"],
    ],
  ],
  [
    "target",
    "目标状态",
    [
      ["open", "打开"],
      ["closed", "关闭"],
    ],
  ],
  [
    "element",
    "元素类型",
    [
      ["popover", "Popover"],
      ["dialog", "Dialog"],
      ["button", "按钮"],
    ],
  ],
  [
    "frequency",
    "使用频率",
    [
      ["low", "低频"],
      ["high", "高频"],
    ],
  ],
  [
    "direction",
    "动画方向",
    [
      ["bottom", "从下"],
      ["top", "从上"],
      ["left", "从左"],
      ["right", "从右"],
    ],
  ],
  [
    "movement",
    "运动方式",
    [
      ["translate", "平移"],
      ["scale", "小幅缩放"],
    ],
  ],
];
export default function DesignJudgment({ vague = false }) {
  const [input, setInput] = useState({
      intent: "locate",
      current: "closed",
      target: "open",
      element: "popover",
      frequency: "low",
      direction: "bottom",
      movement: "translate",
    }),
    [state, setState] = useState("closed"),
    [feedback, setFeedback] = useState(""),
    [text, setText] = useState("更高级、更丝滑、更自然"),
    [focused, setFocused] = useState(false);
  const panel = useRef(null),
    uid = useId().replace(/:/g, ""),
    reduced = matchMedia("(prefers-reduced-motion: reduce)").matches,
    decision = decideMotion(input, reduced);
  function apply() {
    panel.current?.getAnimations().forEach((a) => a.cancel());
    setState(input.target);
    setFocused(false);
    if (panel.current) panel.current.style.transformOrigin = decision.origin;
    const duration = vague ? 1100 : decision.duration;
    const frames = vague
      ? [
          { opacity: 0, transform: "scale(.1) rotate(-90deg)" },
          { opacity: 1, transform: "scale(1) rotate(360deg)" },
        ]
      : decision.frames;
    if (!reduced && duration)
      panel.current?.animate(frames, {
        duration,
        easing: vague ? "ease-in-out" : decision.easing,
      });
    setFeedback(
      vague ? "这段描述没有说明为何采用 1100ms 旋转。" : decision.reason,
    );
  }
  return (
    <section className="p2-judgment">
      <div className="p2-judgment-fields">
        {fields.map(([key, label, options]) => (
          <label key={key}>
            {label}
            <select
              aria-label={label}
              value={input[key]}
              onChange={(e) =>
                setInput((x) => ({ ...x, [key]: e.target.value }))
              }
            >
              {options.map(([v, t]) => (
                <option key={v} value={v}>
                  {t}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      {vague && (
        <label>
          模糊要求
          <textarea value={text} onChange={(e) => setText(e.target.value)} />
        </label>
      )}
      <div className="p2-controls">
        <button className="primary" onClick={apply}>
          执行当前设计任务
        </button>
        <button
          onClick={() => {
            setFocused(true);
            panel.current?.focus();
            setFeedback("反馈定位到 " + `[data-p2-target="${uid}"]`);
          }}
        >
          定位被评审元素
        </button>
      </div>
      <div
        ref={panel}
        tabIndex={-1}
        data-p2-target={uid}
        data-state={state}
        className={"p2-judgment-panel " + (focused ? "is-reviewed" : "")}
      >
        <strong>
          {state === "open" ? "项目详情已打开" : "项目详情已关闭"}
        </strong>
        <p>
          {state === "open"
            ? "项目说明与后续动作在这里可见。"
            : "任务已返回关闭状态，入口仍可继续使用。"}
        </p>
      </div>
      <output className="p2-live">
        {feedback || "先选择条件，再运行同一任务"}
      </output>
      <div className="p2-metrics">
        {vague ? (
          "没有状态约束、参数边界或验收说明。"
        ) : (
          <>
            <strong>{decision.rule}</strong>
            <p>
              {decision.duration}ms · {decision.easing} · {decision.origin} ·{" "}
              {decision.reason}
            </p>
            <p>{decision.limits}</p>
            <code>
              {JSON.stringify(
                {
                  conditions: input,
                  expectedState: input.target,
                  duration: decision.duration,
                  acceptance: "状态匹配；再次操作可中断；定位到实际 DOM",
                },
                null,
                2,
              )}
            </code>
          </>
        )}
      </div>
    </section>
  );
}
