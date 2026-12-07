import React, { useState, useEffect } from "react";

const options = {
  typography: {
    label: "字体",
    presets: [
      ["系统黑体", { "font-family": 'system-ui, "PingFang SC", sans-serif' }],
      ["中英衬线", { "font-family": 'Georgia, "Songti SC", serif' }],
      ["等宽", { "font-family": '"Courier New", monospace' }],
    ],
  },
  color: {
    label: "颜色",
    presets: [
      ["墨绿", { color: "#25483c" }],
      ["靛蓝", { color: "#293c83" }],
      ["暖白", { color: "#fcf5df" }],
    ],
  },
  surface: {
    label: "圆角",
    presets: [
      ["直角", { "border-radius": "0px" }],
      ["小圆角", { "border-radius": "6px" }],
      ["柔和", { "border-radius": "18px" }],
    ],
  },
  space: {
    label: "间距",
    presets: [
      ["紧凑", { padding: "6px" }],
      ["常规", { padding: "12px" }],
      ["宽松", { padding: "24px" }],
    ],
  },
  layout: {
    label: "排列方式",
    presets: [
      ["纵向", { display: "flex", "flex-direction": "column", gap: "12px" }],
      ["横向", { display: "flex", "flex-direction": "row", gap: "12px" }],
      [
        "双列",
        {
          display: "grid",
          "grid-template-columns": "minmax(0,1fr) minmax(0,1fr)",
          gap: "12px",
        },
      ],
    ],
  },
  icon: {
    label: "图标",
    presets: [
      ["细线", { "stroke-width": "1.4px" }],
      ["粗线", { "stroke-width": "3.5px" }],
    ],
  },
  component: {
    label: "组件变体",
    presets: [
      [
        "描边面板",
        {
          "border-style": "solid",
          "border-width": "1px",
          "border-color": "#49544b",
          "border-radius": "6px",
          "box-shadow": "none",
        },
      ],
      [
        "浮起面板",
        {
          "border-width": "0px",
          "border-radius": "14px",
          "box-shadow": "0 6px 20px rgb(20 30 25 / 24%)",
        },
      ],
    ],
  },
};
export function ThemeEditor({
  hostFrame,
  scope,
  project,
  version,
  busy,
  validate,
  onSave,
}) {
  const [group, setGroup] = useState("typography"),
    [choice, setChoice] = useState(0),
    [trial, setTrial] = useState(false),
    [message, setMessage] = useState("");
  const [name, values] = options[group].presets[choice];
  const effective =
    group === "icon"
      ? scope
        ? scope +
          " :is(svg, path, line, polyline), :is(svg,path,line,polyline):is(" +
          scope +
          ")"
        : project.id === "signal"
          ? ".motion svg"
          : ".PhotoView-Slider__toolbarIcon svg"
      : scope || project.area;
  const declarations = Object.entries(values).map(([property, value]) => ({
    property,
    value,
  }));
  useEffect(() => {
    setTrial(false);
    setMessage("");
  }, [version, scope, group, choice]);
  useEffect(() => {
    if (!trial) return;
    const doc = hostFrame.current?.contentDocument;
    let style;
    try {
      if (!doc || !doc.querySelector(effective))
        throw Error(
          group === "icon"
            ? "当前没有可用的 SVG 图标。请在宿主页显示图标后再试。"
            : "当前页没有找到该组件。",
        );
      validate(effective);
      style = doc.createElement("style");
      style.dataset.themePreview = version;
      doc.head.appendChild(style);
      const sheet = style.sheet,
        index = sheet.insertRule(effective + " {}", 0);
      for (const [key, value] of Object.entries(values))
        sheet.cssRules[index].style.setProperty(key, value, "important");
    } catch (e) {
      setMessage(e.message);
      setTrial(false);
    }
    return () => style?.remove();
  }, [trial, version, scope, group, choice]);
  function save() {
    try {
      if (!hostFrame.current?.contentDocument?.querySelector(effective))
        throw Error("目标当前未显示，请在预览中先打开它。");
      validate(effective);
      setTrial(false);
      onSave({ scope: effective, declarations });
    } catch (e) {
      setMessage(e.message);
    }
  }
  return (
    <div className="theme-options">
      <label className="field">
        设计项
        <select
          aria-label="设计项"
          value={group}
          onChange={(e) => {
            setChoice(0);
            setGroup(e.target.value);
          }}
        >
          {Object.entries(options).map(([k, v]) => (
            <option value={k} key={k}>
              {v.label}
            </option>
          ))}
        </select>
      </label>
      <div className="row">
        {options[group].presets.map(([label], i) => (
          <button
            className={i === choice ? "on" : ""}
            aria-pressed={i === choice}
            key={label}
            onClick={() => setChoice(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="row theme-actions">
        <button
          disabled={busy}
          onClick={() => {
            setMessage("");
            setTrial(!trial);
          }}
        >
          {trial ? "结束试用" : "在预览上试用"}
        </button>
        <button disabled={busy} onClick={save}>
          保存{name}版
        </button>
      </div>
      {message && (
        <p role="status" className="note">
          {message}
        </p>
      )}
    </div>
  );
}
