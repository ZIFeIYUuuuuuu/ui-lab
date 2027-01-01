import React, { useState } from "react";
import { ArrowDownToLine, Pipette, Trash2 } from "lucide-react";

function download(look, kind) {
  const declarations = Object.entries(look.style)
    .map(([prop, value]) => "  " + prop + ": " + value + ";")
    .join("\n");
  const css = ".ui-lab-look {\n" + declarations + "\n}";
  const body = {
    "theme.json": JSON.stringify(look, null, 2),
    "theme.css": css,
    "Design.md": [
      "# " + look.name,
      "",
      "来自 " +
        look.project +
        " 的 " +
        look.label +
        "，版本 " +
        look.version +
        "。",
      "",
      "```css",
      css,
      "```",
    ].join("\n"),
    "Rules.md": [
      "# " + look.name + " · 复用约定",
      "",
      "保留当前控件的输入、焦点、事件和业务状态。只复用已选外观，复查窄屏与错误提示。",
      "",
      "所选属性",
      "",
      declarations,
      "",
      "设计依据",
      "",
      ...look.knowledge.map((k) => "- " + k),
    ].join("\n"),
  };
  const url = URL.createObjectURL(
    new Blob([body[kind]], { type: "text/plain;charset=utf-8" }),
  );
  const el = document.createElement("a");
  el.href = url;
  el.download = kind;
  el.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}
export function Looks({ s }) {
  const [name, change] = useState(""),
    [sample, take] = useState(null),
    [choice, select] = useState(""),
    [format, pick] = useState("Design.md");
  const selected =
    s.state.looks?.find((l) => l.id === choice) || s.state.looks?.[0];
  async function capture() {
    try {
      const el = (await s.probe([s.target.selector]))[s.target.selector];
      if (!el?.width) throw Error("请先选中可见的控件");
      const style = {
        "border-radius": el.radius,
        "font-size": el.font,
        "font-weight": el.weight,
        "font-family": el.family,
        "letter-spacing": el.spacing,
      };
      if (el.background?.startsWith("rgb(") && !el.image) {
        style.background = el.background;
        style.color = el.ink;
      }
      take({ style, selector: s.target.selector });
      change(s.target.label + " · " + s.version.name);
    } catch (e) {
      s.alert(e.message);
    }
  }
  return (
    <details className="nl-fold">
      <summary>复用外观 · {s.state.looks?.length || 0}</summary>
      <p>从实际控件取色、字形和圆角。在同一工作台的其他页面也能使用。</p>
      <button
        className="nl-item"
        disabled={s.seen !== s.id || s.version.legacy}
        onClick={capture}
      >
        <Pipette size={14} />
        提取「{s.target.label}」外观
      </button>
      {sample?.selector === s.target.selector && (
        <div className="nl-record">
          <input
            aria-label="外观名称"
            value={name}
            maxLength={52}
            onChange={(e) => change(e.target.value)}
          />
          <small>
            {sample.style.background
              ? "包含纯色背景与字色"
              : "背景含图层或透明，跳过配色"}
          </small>
          <button
            disabled={s.busy || !name.trim()}
            onClick={() =>
              s.run(
                "saveLook",
                { style: sample.style, name, version: s.id, target: s.target },
                (r) => {
                  select(r.id);
                  take(null);
                  s.tell("已保存外观");
                },
              )
            }
          >
            保存到本机
          </button>
        </div>
      )}
      {selected && (
        <>
          <div className="nl-line">
            <select
              aria-label="已存外观"
              value={selected.id}
              onChange={(e) => select(e.target.value)}
            >
              {s.state.looks.map((l) => (
                <option value={l.id} key={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
            <button
              aria-label="移除外观"
              onClick={() =>
                s.run("dropLook", { id: selected.id }, () => select(""))
              }
            >
              <Trash2 size={14} />
            </button>
          </div>
          <small>
            {selected.project} · {selected.label} · {selected.version}
          </small>
          <button
            className="nl-item"
            style={{
              ...Object.fromEntries(
                Object.entries(selected.style).map(([k, v]) => [
                  k.replace(/-([a-z])/g, (_, c) => c.toUpperCase()),
                  v,
                ]),
              ),
              fontSize: "14px",
              justifyContent: "center",
            }}
            onClick={() => s.draw("look", { look: selected.id })}
            disabled={s.busy || s.status}
          >
            在当前控件试用
          </button>
          <div className="nl-line">
            <select
              aria-label="导出格式"
              value={format}
              onChange={(e) => pick(e.target.value)}
            >
              {["Design.md", "Rules.md", "theme.css", "theme.json"].map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
            <button onClick={() => download(selected, format)}>
              <ArrowDownToLine size={14} />
              导出
            </button>
          </div>
        </>
      )}
    </details>
  );
}
