import TextField from "@mui/material/TextField";
import Autocomplete from "@mui/material/Autocomplete";
import React, { useId, useLayoutEffect, useRef, useState } from "react";
import "./decisions.css";

const pieces = [
  ["cover", "封面"],
  ["body", "印刷正文"],
  ["folio", "卷号签"],
];
export function StableDomAnchor({ avoid }) {
  const root = useRef(null);
  const id = useId();
  const [picked, setPicked] = useState("body"),
    [reverse, setReverse] = useState(false),
    [note, setNote] = useState("请核对正文的行宽。"),
    [attached, setAttached] = useState(null);
  const rows = reverse ? [...pieces].reverse() : pieces;
  const reordered = reverse ? [pieces[1], pieces[2], pieces[0]] : rows;
  const target =
    attached && (avoid ? reordered[attached.index]?.[0] : attached.id);
  const resolved = target && reordered.find(([key]) => key === target)?.[1];
  function attach() {
    const index = reordered.findIndex(([key]) => key === picked);
    const element = root.current.children[index];
    setAttached({
      index,
      id: picked,
      locator: avoid
        ? `:nth-child(${index + 1})`
        : `#${CSS.escape(element.id)}`,
    });
  }
  return (
    <>
      <div className="qdecision-pieces" ref={root}>
        {reordered.map(([key, label]) => (
          <span key={key} id={id + "-" + key} data-anchored={target === key}>
            {label}
          </span>
        ))}
      </div>
      <div className="fn-controls">
        <label>
          批注对象{" "}
          <select value={picked} onChange={(e) => setPicked(e.target.value)}>
            {pieces.map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          走查意见{" "}
          <input value={note} onChange={(e) => setNote(e.target.value)} />
        </label>
        <button type="button" onClick={attach}>
          记录 DOM 锚点
        </button>
        <button type="button" onClick={() => setReverse(!reverse)}>
          重排对象
        </button>
      </div>
      <output>
        {attached
          ? `${attached.locator} → ${resolved} · ${note}`
          : "等待批注对象"}
      </output>
    </>
  );
}

export function PointToSubject({ avoid }) {
  const [current, setCurrent] = useState("cover"),
    [width, setWidth] = useState("wide"),
    [sent, setSent] = useState(null);
  const display = pieces.find(([id]) => id === current)?.[1];
  return (
    <>
      <button
        type="button"
        onClick={() => setWidth(width === "wide" ? "narrow" : "wide")}
      >
        {width === "wide" ? "切换窄画布" : "恢复宽画布"}
      </button>
      <div className="qdecision-map" data-width={width}>
        {pieces.map(([key, label]) => (
          <button
            type="button"
            key={key}
            aria-pressed={key === current}
            data-indicated={sent === key}
            onClick={() => setCurrent(key)}
          >
            {label}
          </button>
        ))}
      </div>
      <button type="button" onClick={() => setSent(avoid ? "none" : current)}>
        让对方核对
      </button>
      <output>
        {sent === "none"
          ? "能帮我看看这里吗？"
          : sent
            ? `请核对「${pieces.find(([key]) => key === sent)[1]}」的位置。`
            : `当前指向 · ${display}`}
      </output>
    </>
  );
}

export function HostTypography({ avoid }) {
  const [skin, setSkin] = useState("serif");
  const host = skin === "serif" ? "Georgia,serif" : "system-ui,sans-serif";
  return (
    <>
      <label>
        宿主阅读风格{" "}
        <select value={skin} onChange={(e) => setSkin(e.target.value)}>
          <option value="serif">文献页</option>
          <option value="system">编辑工作台</option>
        </select>
      </label>
      <div className="fn-paper qdecision-fonts" style={{ fontFamily: host }}>
        <h3>Ink and paper · 宿主标题</h3>
        <p style={{ fontFamily: avoid ? "Courier,monospace" : "inherit" }}>
          嵌入的校样说明 · The letter fits the rest of the page.
        </p>
      </div>
    </>
  );
}

export function TypefaceSelection({ avoid }) {
  const [role, setRole] = useState("body");
  const size = role === "body" ? 13 : 31;
  return (
    <>
      <Autocomplete
        options={["body", "title"]}
        value={role}
        disableClearable
        getOptionLabel={(v) =>
          v === "body" ? "物流正文 13px" : "封面大标题 31px"
        }
        onChange={(_, v) => setRole(v)}
        renderInput={(p) => <TextField {...p} label="实际用字号" />}
      />
      <p
        className="fn-paper qdecision-fonts"
        style={{
          fontSize: size,
          fontFamily:
            avoid || role === "title"
              ? "Baskerville,Georgia,serif"
              : "system-ui,sans-serif",
        }}
      >
        货架 B8 · Lot B8 / Serial I1l0
      </p>
      <output>
        {role === "body"
          ? "重点辨认 B/8、I/l/1、O/0。"
          : "大标题可按气质和空间选择字体。"}
      </output>
    </>
  );
}

const toolActions = ["校样", "审稿", "发布"];
export function SharedHoverTarget({ avoid }) {
  const area = useRef(null),
    buttons = useRef([]);
  const [active, setActive] = useState(0),
    [hover, setHover] = useState(null),
    [position, setPosition] = useState(null);
  useLayoutEffect(() => {
    const frame = area.current;
    const item = buttons.current[hover ?? active];
    function refresh() {
      setPosition({
        x: item.offsetLeft,
        y: item.offsetTop,
        w: item.offsetWidth,
        h: item.offsetHeight,
      });
    }
    const observer = new ResizeObserver(refresh);
    observer.observe(frame);
    observer.observe(item);
    refresh();
    return () => observer.disconnect();
  }, [active, hover]);
  return (
    <>
      <div
        className="qdecision-hover"
        ref={area}
        role="group"
        aria-label="切换印刷步骤"
        onPointerLeave={() => setHover(null)}
      >
        {!avoid && position && (
          <span
            aria-hidden="true"
            className="qdecision-runner"
            style={{
              transform: `translate(${position.x}px,${position.y}px)`,
              width: position.w,
              height: position.h,
            }}
          />
        )}
        {toolActions.map((name, i) => (
          <button
            type="button"
            ref={(node) => {
              buttons.current[i] = node;
            }}
            key={name}
            data-background={avoid && (hover ?? active) === i}
            aria-pressed={active === i}
            onPointerEnter={() => setHover(i)}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(null)}
            onClick={() => setActive(i)}
          >
            {name}
          </button>
        ))}
      </div>
      <output>当前步骤 · {toolActions[active]}</output>
    </>
  );
}

export function InteractionTradeoff({ avoid }) {
  const [group, setGroup] = useState(true),
    [focus, setFocus] = useState("排版"),
    [open, setOpen] = useState(false);
  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={group}
          onChange={(e) => {
            setGroup(e.target.checked);
            setOpen(false);
          }}
        />
        编辑同一份表格
      </label>
      <div className="qdecision-trade" data-grouped={avoid || group}>
        {(group ? ["排版", "校正", "颜色"] : ["预约", "发送邮件", "撤销"]).map(
          (name) => (
            <button
              type="button"
              key={name}
              aria-pressed={focus === name && open}
              onClick={() => {
                setFocus(name);
                setOpen(true);
              }}
            >
              {name}
            </button>
          ),
        )}
      </div>
      <output>
        {open
          ? `当前任务 · ${focus}`
          : group
            ? "围绕同一对象"
            : "各动作有独立业务目标"}
      </output>
    </>
  );
}

export function WorkbenchCard({ avoid }) {
  const [view, setView] = useState("detail"),
    [saved, setSaved] = useState(false);
  return (
    <article className="fn-paper qdecision-card" data-unfocused={avoid}>
      <h3>印刷工单 18</h3>
      <p>
        {view === "detail"
          ? "等待校样确认 · 今日 15:30"
          : "B6 · 胶订 · 计划 300 份"}
      </p>
      <div className="fn-row">
        <button
          type="button"
          className="qdecision-strong"
          onClick={() => setSaved((x) => !x)}
        >
          {saved ? "撤回确认" : "确认校样"}
        </button>
        <button
          type="button"
          onClick={() => setView(view === "detail" ? "spec" : "detail")}
        >
          {view === "detail" ? "规格" : "基本信息"}
        </button>
      </div>
      <output>{saved ? "校样已确认" : "等待确认"}</output>
    </article>
  );
}

export function CardDepthRecipe({ avoid }) {
  const [raised, setRaised] = useState(false),
    [more, setMore] = useState(false);
  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={raised}
          onChange={(e) => setRaised(e.target.checked)}
        />
        从承托面抬起
      </label>
      <div className="qdecision-card-bed">
        <article
          className="fn-paper qdecision-structure"
          data-raised={raised && !avoid}
          data-compact={avoid}
        >
          <h3>印版用料</h3>
          <p>两色专版，共三张。</p>
          <button
            type="button"
            aria-expanded={more}
            onClick={() => setMore(!more)}
          >
            {more ? "收起说明" : "查看说明"}
          </button>
          {more && <p>检查接触阴影是否随抬起变化。</p>}
        </article>
      </div>
    </>
  );
}

export function WireframeStructure({ avoid }) {
  const [layout, setLayout] = useState("side");
  return (
    <>
      <label>
        版面结构{" "}
        <select value={layout} onChange={(e) => setLayout(e.target.value)}>
          <option value="side">两栏并排</option>
          <option value="stack">上下阅读</option>
        </select>
      </label>
      <div
        className="qdecision-wireframe"
        data-layout={layout}
        data-decoration={avoid}
      >
        <div>
          <strong>交付期</strong>
          <span>11 月 28 日</span>
        </div>
        <div>
          <strong>收件信息</strong>
          <span>工坊 / 西二号间</span>
        </div>
      </div>
      <output>先检查两块信息是否挤压，再分配颜色和字体。</output>
    </>
  );
}

export function PersonalitySystem({ avoid }) {
  const [style, setStyle] = useState("warm");
  const warm = style === "warm";
  return (
    <>
      <label>
        工作室语气{" "}
        <select value={style} onChange={(e) => setStyle(e.target.value)}>
          <option value="warm">旧刊编辑室</option>
          <option value="precise">精密印艺</option>
        </select>
      </label>
      <article
        className="fn-paper qdecision-voice"
        data-personality={style}
        data-conflict={avoid}
      >
        <small>{warm ? "装帧随笔" : "K-12 / PRINT LOG"}</small>
        <h3>{warm ? "留给下一版的题记" : "印次确认"}</h3>
        <p>
          {warm
            ? "这本厚纸刊将在明早整理。"
            : "预计交付 09:15，归档前核对附件。"}
        </p>
      </article>
    </>
  );
}
