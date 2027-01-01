import { Looks } from "./Looks";
import { compatible } from "./interactions.mjs";
import { rankReferences } from "./match.mjs";
import React, { useState, useEffect } from "react";
import {
  ArrowUpRight,
  Check,
  Dices,
  Heart,
  Layers,
  LockKeyhole,
  PanelLeftClose,
  PanelRightClose,
  Sparkles,
  X,
} from "lucide-react";

import { Icon, number, code, origins, Scope } from "./panel-controls";
export { Icon, number, Scope } from "./panel-controls";
import { History, Apply, Notes } from "./review-panels";
function Sources({ s }) {
  const { version: v } = s;
  return (
    <details className="nl-fold">
      <summary>参考与设计依据</summary>
      {v.material?.map((m) => (
        <a
          className="nl-source"
          key={m.id}
          href={m.url}
          target="_blank"
          rel="noopener"
        >
          <span>
            {m.name}
            <ArrowUpRight size={13} />
          </span>
          <small>
            {m.license} · {m.summary}
          </small>
        </a>
      ))}
      {v.principles?.map((k) => (
        <a
          className="nl-source"
          key={k.id}
          href={"/#/knowledge/" + k.id}
          target="_blank"
          rel="noopener"
        >
          <span>
            {k.name}
            <ArrowUpRight size={13} />
          </span>
          <small>{k.summary}</small>
        </a>
      ))}
      <small>这些是设计参考，实际效果请在原页操作。</small>
    </details>
  );
}
function Candidate({ s }) {
  const { group, version: v, start, id } = s;
  const index = group.findIndex((x) => x.id === id);
  const fav = s.state.favorites.includes(id);
  if (!group.length)
    return v.id !== "original" ? (
      <div className="nl-base">
        <span>基于 {number(v)}</span>
        <b>{v.name}</b>
      </div>
    ) : null;
  return (
    <section className="nl-candidate">
      <div className="nl-strip">
        <button
          aria-pressed={id === start?.id}
          onClick={() => {
            s.select(start?.id || "original");
            s.setPanel("preview");
          }}
          title={start?.name}
        >
          {start?.id === "original" ? "原版" : "起点"}
        </button>
        {group.map((d, i) => (
          <button
            key={d.id}
            aria-pressed={id === d.id}
            onClick={() => {
              s.choose(d.id);
              s.setPanel("preview");
            }}
            aria-label={"候选 " + code(i) + " " + d.name}
            title={d.name}
          >
            {code(i)}
          </button>
        ))}
        <span style={{ flex: 1 }} />
        {v.id !== "original" && !v.legacy && (
          <Icon
            icon={Heart}
            label={fav ? "取消收藏" : "收藏此版"}
            aria-pressed={fav}
            className={fav ? "nl-liked" : ""}
            onClick={() => s.run("favorite", { id })}
          />
        )}
      </div>
      <button className="nl-link" onClick={() => s.setPanel("preview")}>
        收起设置，原位比较 ↗
      </button>
      <div className="nl-line">
        <h3>{v.name}</h3>
        <small>
          {number(v)}
          {index >= 0 && " · " + origins[v.source]}
        </small>
      </div>
      {v.reason && <p>{v.reason}</p>}
      {v.interactions?.map((m) => (
        <p key={m.id + m.slot} className="nl-motion-note">
          <strong>
            {v.material?.find((x) => x.id === m.id)?.name} · {m.name}
          </strong>
          <br />
          {m.hint}
        </p>
      ))}
      {v.id !== "original" && !v.legacy && (
        <>
          <div className="nl-line">
            <button
              className="nl-ghost"
              onClick={() =>
                s.setCompare(s.compare ? "" : v.parent || "original")
              }
            >
              {s.compare ? "退出对比" : "对比起点"}
            </button>
            <button
              className="nl-keep"
              onClick={s.adopt}
              disabled={!!s.conflict || s.busy || s.seen !== v.id}
            >
              <Check size={14} />
              {s.state.base === id ? "已留用" : "留用这版"}
            </button>
          </div>
          <Sources s={s} />
        </>
      )}
    </section>
  );
}
const locks = {
  layout: "布局",
  type: "字形",
  color: "颜色",
  radius: "圆角",
  crop: "裁切",
  motion: "动效",
};
function LockControls({ s }) {
  const sel = s.target?.selector;
  const locked = s.regions.some((t) => t.selector === sel);
  return (
    <details className="nl-fold">
      <summary>
        锁定不想改的部分 {s.locks.length + s.regions.length || ""}
      </summary>
      <div className="nl-chips">
        {Object.entries(locks).map(([k, label]) => (
          <button
            key={k}
            aria-pressed={s.locks.includes(k)}
            onClick={() =>
              s.lock(
                s.locks.includes(k)
                  ? s.locks.filter((x) => x !== k)
                  : [...s.locks, k],
              )
            }
          >
            {label}
          </button>
        ))}
      </div>
      {s.target && (
        <button className="nl-link" onClick={s.lockRegion}>
          <LockKeyhole size={13} />
          {locked ? "解除" : "锁住"}「{s.target.label}」
        </button>
      )}
      {s.regions.map((t) => (
        <button
          key={t.selector}
          className="nl-pill"
          onClick={() => s.protect(s.regions.filter((x) => x !== t))}
        >
          {t.label} <X size={12} />
        </button>
      ))}
      <p>锁定后，下一轮在当前版本上只改变未锁定的部分。</p>
    </details>
  );
}
function Models({ s }) {
  const model =
    s.models.find((x) => x.id === s.model) || s.models.find((x) => x.default);
  return (
    <div className="nl-line">
      <select
        aria-label="Codex 模型"
        value={s.model}
        onChange={(e) => {
          s.chooseModel(e.target.value);
          s.think("");
        }}
      >
        <option value="">本机默认模型</option>
        {s.models.map((m) => (
          <option key={m.id} value={m.id}>
            {m.name}
          </option>
        ))}
      </select>
      <select
        aria-label="思考程度"
        value={s.effort}
        onChange={(e) => s.think(e.target.value)}
      >
        <option value="">默认思考</option>
        {(model?.levels || ["low", "medium", "high"])
          .filter((l) => l !== "persistent")
          .map((l) => (
            <option key={l} value={l}>
              {{
                minimal: "最少",
                low: "低",
                medium: "中",
                high: "高",
                xhigh: "极高",
              }[l] || l}
            </option>
          ))}
      </select>
    </div>
  );
}
function Reference({ s }) {
  const actions =
    s.project?.kind === "next"
      ? compatible(s.target, s.refs, s.locks, s.regions)
      : [];
  const group =
    s.project?.kind === "next" &&
    !s.target?.motionSlot &&
    s.items
      .filter(
        (t) =>
          t.motionSlot &&
          s.target?.ancestors?.includes(t.selector) &&
          compatible(t, s.refs, s.locks, s.regions).length,
      )
      .sort((a, b) => b.ancestors.length - a.ancestors.length)[0];
  const recommended = rankReferences(
    s.catalog,
    s.target,
    s.intent,
    s.state.decisions,
  );
  return (
    <>
      <div className="nl-line">
        <span className="nl-muted">参考组件</span>
        <a
          className="nl-link"
          href={"/components/?returnTo=" + s.channel}
          target="_blank"
          rel="noopener"
        >
          去展厅挑选 <ArrowUpRight size={14} />
        </a>
      </div>
      {group && (
        <button
          className="nl-motion-note"
          onClick={() => s.selectTarget(group)}
        >
          试用整组交互 · {group.label} ↗
        </button>
      )}
      {actions.length > 0 && s.amount > 0 && (
        <div className="nl-recipes">
          <small>
            {s.refs.length ? "已选交互" : "可直接试用"} · {actions.length}
          </small>
          {actions.map((m) => (
            <button
              key={m.id}
              title={m.hint}
              aria-pressed={s.refs.includes(m.id)}
              onClick={() =>
                s.bring(
                  s.refs.includes(m.id)
                    ? s.refs.filter((x) => x !== m.id)
                    : [m.id, ...s.refs].slice(0, 3),
                )
              }
            >
              <span>{m.name}</span>
              {s.catalog.find((c) => c.id === m.id)?.zhName}
              <b>{s.refs.includes(m.id) ? "✓" : "+"}</b>
            </button>
          ))}
        </div>
      )}
      {recommended.length > 0 && (
        <details className="nl-picks">
          <summary>
            {s.source === "codex" ? "自动推荐" : "查看相近参考"} ·{" "}
            {recommended.length} 项
          </summary>
          {recommended.map((id) => {
            const item = s.catalog.find((i) => i.id === id),
              on = s.refs.includes(id);
            return (
              <div key={id} className="nl-line">
                <a
                  href={item.demo}
                  target="_blank"
                  rel="noopener"
                  title={item.summary}
                >
                  {item.zhName}
                  {s.project?.kind === "next" &&
                  compatible(s.target, [item.id], s.locks, s.regions).length > 0
                    ? " · 可交互"
                    : ""}{" "}
                  <ArrowUpRight size={12} />
                </a>
                <button
                  aria-pressed={on}
                  onClick={() =>
                    s.bring(
                      on
                        ? s.refs.filter((k) => k !== id)
                        : [id, ...s.refs].slice(0, 3),
                    )
                  }
                >
                  {on ? "移除" : "选作参考"}
                </button>
              </div>
            );
          })}
        </details>
      )}
      {s.refs
        .filter((id) => !actions.some((m) => m.id === id))
        .map((id) => (
          <button
            key={id}
            className="nl-pill"
            onClick={() => s.bring(s.refs.filter((x) => x !== id))}
          >
            {s.catalog.find((i) => i.id === id)?.zhName || id} <X size={12} />
          </button>
        ))}
      {s.refs.length > 0 && (
        <small>
          {actions.length
            ? "选中可交互参考后，候选会绑定真实控件。其余组件提供设计参考。"
            : s.source === "codex"
              ? "传入参考源码与依赖片段，当前选区没有匹配的可执行交互。"
              : "优先适配首个参考；复杂效果可用 Codex 探索。"}
        </small>
      )}
    </>
  );
}
function Manual({ s }) {
  const knobs = {
    "border-radius": ["圆角", 0, 48, 12, "px"],
    padding: ["内距", 0, 48, 16, "px"],
    "font-size": ["字号", 12, 56, 16, "px"],
    "font-weight": ["字重", 300, 900, 500, ""],
    gap: ["间距", 0, 56, 16, "px"],
    color: ["字色"],
    "background-color": ["底色"],
    "font-family": ["字体"],
  };
  const [prop, setProp] = useState("border-radius"),
    [value, setValue] = useState(12);
  const [label, min, max, init, unit] = knobs[prop];
  const text = init !== undefined ? value + unit : value;
  return (
    <details className="nl-fold">
      <summary>手调一项</summary>
      <div className="nl-line">
        <select
          aria-label="要手调的属性"
          value={prop}
          onChange={(e) => {
            const k = e.target.value;
            setProp(k);
            setValue(
              knobs[k][3] ?? (k === "font-family" ? "system-ui" : "#1c3b31"),
            );
          }}
        >
          {Object.entries(knobs).map(([k, o]) => (
            <option key={k} value={k}>
              {o[0]}
            </option>
          ))}
        </select>
        {init !== undefined ? (
          <>
            <input
              type="range"
              aria-label={label}
              min={min}
              max={max}
              step={prop === "font-weight" ? 100 : 1}
              value={value}
              onChange={(e) => setValue(+e.target.value)}
            />
            <small>{text}</small>
          </>
        ) : prop === "font-family" ? (
          <select
            aria-label="字体"
            value={text}
            onChange={(e) => setValue(e.target.value)}
          >
            <option>system-ui</option>
            <option>serif</option>
            <option>monospace</option>
          </select>
        ) : (
          <input
            type="color"
            aria-label={label}
            value={text}
            onChange={(e) => setValue(e.target.value)}
          />
        )}
        <button
          disabled={s.busy || s.status}
          onClick={() =>
            s.draw("manual", { property: prop, value: String(text) })
          }
        >
          试用
        </button>
      </div>
    </details>
  );
}
function Draw({ s }) {
  const label =
    s.amount === 0
      ? "保持当前"
      : s.amount < 34
        ? "微调"
        : s.amount < 67
          ? "换个做法"
          : "大胆探索";
  if (!s.target)
    return (
      <>
        <Scope s={s} />
        <p>点击网页里的控件，或选择整页。</p>
        <button onClick={() => s.modeTo("pick")}>点选部件</button>
      </>
    );
  const ai = s.source === "codex";
  const locked = s.regions.some(
    (t) =>
      t.selector === s.target.selector || t.inside.includes(s.target.selector),
  );
  const available =
    s.project.kind === "next"
      ? compatible(s.target, s.refs, s.locks, s.regions)
      : [];
  const max = ai
    ? 8
    : available.length
      ? Math.min(
          8,
          available.length *
            (s.amount >= 34 &&
            !s.target.auth &&
            s.target.groupKind !== "tools" &&
            !s.locks.includes("layout")
              ? 2
              : 1),
        )
      : s.amount < 34
        ? 4
        : ["page", "login"].includes(s.target.role) && s.target.auth
          ? 6
          : ["button", "submit"].includes(s.target.role)
            ? 5
            : 4;
  return (
    <>
      <div className="nl-line">
        <Scope s={s} />
        <small>{s.target.auth ? "登录流程" : s.target.tag}</small>
      </div>
      {s.group.length > 0 && s.id === s.start?.id ? (
        <button className="nl-link" onClick={() => s.setPanel("preview")}>
          回看上组 {s.group.length} 版 ↗
        </button>
      ) : (
        <Candidate s={s} />
      )}
      <div className="nl-source-mode">
        <button aria-pressed={!ai} onClick={() => s.from("local")}>
          <Layers size={15} />
          本地组合
        </button>
        <button aria-pressed={ai} onClick={() => s.from("codex")}>
          <Sparkles size={15} />
          Codex 创作
        </button>
      </div>
      <small>
        {ai
          ? "基于当前版本与所选源码生成，提交后可取消。"
          : "即时预览 · 在原页切换，不调用模型"}
      </small>
      <div className="nl-line">
        <label htmlFor="nl-degree">变化幅度</label>
        <span>
          {label} <b className="nl-num">{s.amount}</b>
        </span>
      </div>
      <input
        type="range"
        id="nl-degree"
        style={{ "--amount": s.amount + "%" }}
        min="0"
        max="100"
        value={s.amount}
        onChange={(e) => s.setAmount(+e.target.value)}
      />
      <textarea
        aria-label="设计意图"
        value={s.intent}
        onChange={(e) => s.describe(e.target.value)}
        placeholder={
          ai ? "比如，保留分栏，让输入更紧凑" : "可留空，或试试「分步」「紧凑」"
        }
        rows="2"
        maxLength={700}
      />
      {ai && <Models s={s} />}
      {s.included.length > 0 && (
        <button className="nl-link" onClick={() => s.reveal("notes")}>
          已选 {s.included.length} 条批注 · Codex 读取
        </button>
      )}
      <Reference s={s} />
      <LockControls s={s} />
      <Manual s={s} />
      <Looks key={s.id + s.target.selector} s={s} />
      <div className="nl-sticky">
        {locked ? (
          <button
            className="nl-black"
            onClick={() =>
              s.protect(
                s.regions.filter(
                  (t) =>
                    t.selector !== s.target.selector &&
                    !t.inside.includes(s.target.selector),
                ),
              )
            }
          >
            已锁定 · 解锁后再抽
          </button>
        ) : (
          <div className="nl-line">
            <select
              aria-label="候选数量"
              value={Math.min(max, s.count)}
              onChange={(e) => s.setCount(+e.target.value)}
            >
              {Array.from({ length: max }, (_, i) => (
                <option key={i} value={i + 1}>
                  {i + 1} 版
                </option>
              ))}
            </select>
            <button
              className="nl-black"
              disabled={
                !!s.conflict || !s.ready || s.busy || s.status || s.offRoute
              }
              onClick={() => s.draw("draw", { count: Math.min(max, s.count) })}
            >
              <Dices size={17} />
              {s.status
                ? "生成中…"
                : s.amount === 0
                  ? "保持当前版"
                  : (ai ? "Codex 创作" : "立即抽卡") +
                    " · " +
                    number(s.version)}
            </button>
          </div>
        )}
        <small>
          {ai
            ? "发送相关前端源码和所选意见。先预览，再确认写入。"
            : "左右键切换 · 留用后仍需确认才写回"}
        </small>
      </div>
    </>
  );
}
const headings = {
  draw: "抽 UI",
  notes: "批注",
  history: "版本",
  apply: "应用到项目",
  more: "更多工具",
};
export function Panel({ s }) {
  const [left, move] = useState(null);
  const side =
    left ?? (s.rect && s.rect.x + s.rect.width / 2 > innerWidth * 0.55);
  const wrap = React.useRef(null);
  useEffect(() => {
    if (wrap.current) wrap.current.scrollTop = 0;
  }, [s.panel, s.id, s.plan, s.target?.selector]);
  const title = headings[s.panel];
  if (!title || s.compare) return null;
  return (
    <aside
      className={
        "nl-panel" + (side ? " nl-left" : "") + (s.plan ? " nl-diff" : "")
      }
      aria-label={title}
    >
      <div className="nl-line nl-head">
        <b>{title}</b>
        <small>{s.project.name}</small>
        <span style={{ flex: 1 }} />
        <Icon
          icon={side ? PanelRightClose : PanelLeftClose}
          label="换到另一侧"
          onClick={() => move(!side)}
        />
        <Icon icon={X} label="收起面板" onClick={s.clearMode} />
      </div>
      <div className="nl-scroll" ref={wrap}>
        {s.panel === "draw" && <Draw s={s} />}
        {s.panel === "notes" && <Notes s={s} />}
        {s.panel === "history" && <History s={s} />}
        {s.panel === "apply" && <Apply s={s} />}
        {s.panel === "more" && (
          <>
            <button className="nl-item" onClick={() => s.modeTo("region")}>
              框选范围 · 选择框内最大完整部件
            </button>
            <button
              className="nl-item"
              onClick={() => {
                s.pause(!s.paused);
                s.setPanel("");
              }}
            >
              {s.paused ? "继续播放" : "暂停动效"}
            </button>
            <button
              className="nl-item"
              onClick={() => {
                s.narrow(!s.wide);
                s.setPanel("");
              }}
            >
              {s.wide ? "恢复完整窗口" : "窄屏检查 · 390 px"}
            </button>
            <button className="nl-item" onClick={s.share}>
              复制当前版本的本机评审链接
            </button>
            <a
              className="nl-item"
              href="/workbench/terms/"
              target="_blank"
              rel="noopener"
            >
              查动效词库 ↗
            </a>
            <a
              className="nl-item"
              href="/workbench/motion/"
              target="_blank"
              rel="noopener"
            >
              从参考复刻动效 ↗
            </a>
            {s.project.kind === "sheet" && (
              <a
                className="nl-item"
                href={"/workbench/studio/?project=" + s.pid.slice(6)}
              >
                打开经典工作台与旧版批注 ↗
              </a>
            )}
            <a className="nl-item" href="/workbench/projects/">
              返回项目库
            </a>
          </>
        )}
      </div>
    </aside>
  );
}
