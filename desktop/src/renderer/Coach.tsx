import { createPortal } from "react-dom";
import { springSamples } from "../shared/spring";
import { useState, useEffect, useRef } from "react";
import {
  ScanSearch,
  BookOpen,
  SlidersHorizontal,
  ChevronRight,
  Sparkles,
  LoaderCircle,
} from "lucide-react";
import { useLab } from "./ui";
import type { Adjustments } from "../shared/contracts";
import "./coach.css";

export function Diagnosis({ onPick }: { onPick: () => void }) {
  const { state, send, catalog, methods } = useLab();
  const job = state.diagnosis;
  const [expanded, setExpanded] = useState(true);
  if (!job)
    return (
      <button
        type="button"
        aria-label="AI 诊断"
        className={"diagnose-start" + (state.target ? " compact" : "")}
        disabled={state.server !== "ready" || state.task?.status === "running"}
        title="用 Codex 分析控件尺寸、过渡与溢出，不发送页面文字。"
        onClick={() => {
          setExpanded(true);
          send({ type: "diagnose" });
        }}
      >
        <span className="coach-mark">
          <ScanSearch />
        </span>
        <span>
          <strong>AI 诊断</strong>
          {!state.target && <small>用 Codex 查找可改进的部件</small>}
        </span>
        <ChevronRight />
      </button>
    );
  return (
    <section className="coach diagnosis">
      <div className="row">
        {job.running ? <LoaderCircle className="spin" /> : <Sparkles />}
        <strong>页面诊断</strong>
        <span className="grow" />
        {job && !job.running && (
          <button
            className="text-action"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? "收起" : "展开"}
          </button>
        )}
        <button
          className="text-action"
          disabled={
            state.server !== "ready" || state.task?.status === "running"
          }
          onClick={() => {
            setExpanded(true);
            send(
              job?.running ? { type: "stopDiagnosis" } : { type: "diagnose" },
            );
          }}
        >
          {job?.running ? "停止" : job ? "重新诊断" : "AI 诊断"}
        </button>
      </div>
      {(!job || job.running) && (
        <p className="minor">Codex 正在分析控件与设计方法…</p>
      )}
      {job && expanded && (
        <>
          {job.error && <p role="alert">{job.error}</p>}
          {job.rows.length > 0 && (
            <p className="minor">
              静态采样 · {job.rows.length} 处建议 ·{" "}
              {job.tokens.toLocaleString()} tokens
            </p>
          )}
          {job.rows.map((row, index) => (
            <article key={row.selector}>
              <div className="row">
                <strong>{row.label}</strong>
                <small title={row.selector}>{row.selector}</small>
              </div>
              <p className="minor">{row.evidence}</p>
              <p>{row.problem}</p>
              <p className="advice">{row.suggestion}</p>
              <p className="minor">{row.avoid}</p>
              <p>
                {row.methods
                  .map(
                    (id) =>
                      methods.find((m) => m.id === id)?.title.split(" ")[0],
                  )
                  .join(" / ")}
              </p>
              <button
                data-locate={row.selector}
                onClick={() => {
                  send({ type: "finding", index });
                  setExpanded(false);
                  onPick();
                }}
              >
                定位并采用方法
                {row.refs.length
                  ? " · " + catalog.find((c) => c.id === row.refs[0])?.name
                  : ""}
              </button>
            </article>
          ))}
        </>
      )}
    </section>
  );
}
export function Methods() {
  const { state, send, methods, catalog, lookup } = useLab();
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(8);
  const target = state.target!;
  const selected = state.methods;
  const matching = methods.filter((m) =>
    [m.title, m.explain, m.summary, m.rule, m.scene]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const linkedMethods = new Set(
    catalog
      .filter((c) => state.references.includes(c.id))
      .flatMap((c) => c.related),
  );
  const score = (m: (typeof methods)[number]) =>
    Math.max(
      -3,
      Math.min(
        3,
        state.studio.feedback
          .filter((v) => v.enabled && v.rules.includes(m.id))
          .reduce((score, v) => score + (v.kind === "采纳" ? 1 : -1), 0),
      ),
    ) +
    Number(linkedMethods.has(m.id)) * 15 +
    Number(selected.includes(m.id)) * 100 +
    Number(
      selected.some((id) => methods.find((v) => v.id === id)?.rule === m.rule),
    ) *
      20 +
    Number(
      m.types?.includes(target.groupKind === "segments" ? "tabs" : target.tag),
    ) *
      5 +
    Number(m.id.startsWith("term/"));
  const results = matching
    .map((m) => ({ m, score: score(m) }))
    .sort((a, b) => b.score - a.score);
  const linked = (c: (typeof catalog)[number]) =>
    c.related.some(
      (id) =>
        selected.includes(id) ||
        selected.some((v) => methods.find((m) => m.id === v)?.rule === id),
    );
  const refs = catalog
    .filter(
      (c) =>
        c.demo &&
        (linked(c) ||
          state.compatible.includes(c.id) ||
          state.references.includes(c.id) ||
          c.id.startsWith(
            target.groupKind === "segments" ? "tabs/" : target.tag + "/",
          )),
    )
    .sort(
      (a, b) =>
        Number(state.references.includes(b.id)) * 2 -
        Number(state.references.includes(a.id)) * 2 +
        Number(linked(b)) -
        Number(linked(a)),
    )
    .slice(0, 4);
  return (
    <section className="coach">
      <details key={target.selector} open={!!state.advice || !!selected.length}>
        <summary>
          <BookOpen />
          设计方法
          <span className="grow" />
          <small>{selected.length} / 6</small>
          <ChevronRight />
        </summary>
        {state.advice && <p className="advice">{state.advice}</p>}
        <p className="minor">
          勾选后随下一次生成发送给 Codex。展开词条可看用法、风险和真实案例。
        </p>
        <input
          type="search"
          aria-label="搜索设计方法"
          value={query}
          placeholder="搜索动效、规则与交互配方"
          onChange={(e) => {
            setQuery(e.target.value);
            setLimit(8);
          }}
        />
        {results.slice(0, limit).map(({ m }) => (
          <div key={m.id} className="method">
            <input
              type="checkbox"
              aria-label={m.title}
              data-method={m.id}
              checked={selected.includes(m.id)}
              onChange={() => send({ type: "method", id: m.id })}
            />
            <details>
              <summary>{m.title}</summary>
              <p>{m.explain}</p>
              {state.studio.feedback
                .filter((v) => v.rules.includes(m.id))
                .slice(-3)
                .map((v) => (
                  <p className="studio-reason" key={v.id}>
                    本项目 · {v.kind} · {v.reason}
                    {!v.enabled && "（已停用）"}
                  </p>
                ))}
              <button className="text-action" onClick={() => lookup(m.id)}>
                查看出处与关联
              </button>
              {m.scene && <p>适用 · {m.scene}</p>}
              {m.pitfall && <p>避免 · {m.pitfall}</p>}
              {m.demo && (
                <>
                  {m.id !== m.rule && (
                    <p className="minor">
                      {methods.find((v) => v.id === m.rule)?.title} ·{" "}
                      {m.summary}
                    </p>
                  )}
                  <div className="row">
                    <button
                      className="text-action"
                      data-example={m.id}
                      onClick={() => send({ type: "demo", id: m.id })}
                    >
                      操作案例
                    </button>
                    {m.compare && (
                      <button
                        className="text-action"
                        onClick={() =>
                          send({ type: "demo", id: m.id + "/compare" })
                        }
                      >
                        正反对照
                      </button>
                    )}
                  </div>
                </>
              )}
            </details>
          </div>
        ))}
        {!results.length && <p>没有匹配项</p>}
        {results.length > limit && (
          <button className="text-action" onClick={() => setLimit(limit + 12)}>
            更多方法 · 共 {results.length} 条
          </button>
        )}
        {refs.length > 0 && <p className="minor">方法与部件参考</p>}
        {refs.map((c) => (
          <div className="row" key={c.id}>
            <button
              className="text-action"
              aria-pressed={state.references.includes(c.id)}
              onClick={() => send({ type: "reference", id: c.id })}
            >
              {state.references.includes(c.id) ? "✓ " : "＋ "}
              {c.name}
              {linked(c) ? " · 方法关联" : ""}
            </button>
            <span className="grow" />
            <button
              className="text-action"
              onClick={() => send({ type: "demo", id: c.id })}
            >
              试用
            </button>
          </div>
        ))}
      </details>
    </section>
  );
}
const sliders = [
  ["radius", "圆角", 0, 48, 1],
  ["size", "字号", 10, 54, 1],
  ["spacing", "字间距", -1, 8, 0.25],
  ["padding", "水平内边距", 0, 36, 1],
  ["gap", "间隙", 0, 48, 1],
  ["duration", "过渡时长", 0, 800, 10],
] as const;
function hex(css: string) {
  const channels = css.match(/\d+/g);
  return channels?.length
    ? "#" +
        channels
          .slice(0, 3)
          .map((v) => Number(v).toString(16).padStart(2, "0"))
          .join("")
    : "#000000";
}
function SpringCurve({ values }: { values: Adjustments }) {
  const samples = springSamples(values);
  const h = 57;
  const y = (n: number) => (78 - h * n).toFixed(2);
  const points = samples.map((v, i) => [6 + i * 3, y(v)].join(",")).join(" ");
  const peak = Math.max(...samples);
  return (
    <div className="curve">
      <div className="row">
        弹簧响应
        <span className="grow" />
        <small>峰值 {Math.round(peak * 100)}%</small>
      </div>
      <svg
        viewBox="0 -32 252 118"
        role="img"
        aria-label={"弹簧响应，峰值 " + Math.round(peak * 100) + "%"}
      >
        <path
          d="M6 78H246 M6 21H246 M66 -28V78 M126 -28V78 M186 -28V78"
          stroke="#d0d2e4"
          strokeDasharray="3 3"
          strokeWidth="1"
        />
        <polygon points={points + " 246,78"} fill="#6253ea12" stroke="none" />
        <polyline
          points={points}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="6" cy="78" r="3.4" fill="currentColor" />
        <circle cx="246" cy="21" r="3.4" fill="currentColor" />
      </svg>
    </div>
  );
}
function percent(n: number, min: number, max: number) {
  return {
    "--fraction":
      Math.max(0, Math.min(100, ((n - min) * 100) / (max - min))) + "%",
  } as React.CSSProperties;
}
export function Parameters({ actions }: { actions: HTMLDivElement | null }) {
  const { state, send } = useLab();
  const { computed } = state.target!;
  const [values, setValues] = useState<Adjustments>(state.adjustments);
  const last = useRef<Adjustments>(values);
  const pending = useRef(0);
  const total = Object.keys(state.adjustments).length;
  useEffect(() => {
    if (!total) {
      last.current = {};
      setValues({});
    }
  }, [total]);
  useEffect(() => () => cancelAnimationFrame(pending.current), []);
  function change(patch: Adjustments) {
    last.current = { ...last.current, ...patch };
    setValues(last.current);
    cancelAnimationFrame(pending.current);
    pending.current = requestAnimationFrame(() =>
      send({ type: "adjust", values: last.current }),
    );
  }
  const current = {
    size: computed.font,
    radius: computed.radius,
    gap: computed.gap,
    padding: computed.padding.split(" ")[1] ?? computed.padding,
    spacing: computed.spacing,
    duration: computed.duration,
  };
  return (
    <section className="coach parameters">
      <details open={total > 0 || undefined}>
        <summary>
          <SlidersHorizontal />
          实时调参
          <span className="grow" />
          {total > 0 && <small>{total} 项</small>}
          <ChevronRight />
        </summary>
        <p className="minor">仅预览当前部件，过渡也作用于直接子按钮。</p>
        <fieldset
          disabled={
            state.task?.status === "running" ||
            state.locks.some((l) => l.selector === state.target?.selector)
          }
        >
          {sliders.map(([key, label, min, max, step]) => {
            const n = values[key] ?? (parseFloat(current[key] ?? "") || 0);
            return (
              <label key={key}>
                {label}
                <input
                  type="range"
                  aria-label={label}
                  min={min}
                  max={max}
                  step={step}
                  value={n}
                  style={percent(n, min, max)}
                  onChange={(e) => change({ [key]: e.target.valueAsNumber })}
                />
                <output>
                  {n}
                  {key === "duration" ? "ms" : "px"}
                </output>
              </label>
            );
          })}
          <label>
            缓动
            <select
              aria-label="缓动"
              value={values.easing ?? ""}
              onChange={(e) =>
                change({
                  easing: e.target.value as Adjustments["easing"],
                  ...(e.target.value === "spring" &&
                  values.duration === undefined
                    ? { duration: 450 }
                    : {}),
                })
              }
            >
              <option value="" disabled>
                沿用当前
              </option>
              <option value="spring">弹簧曲线</option>
              {["ease-out", "ease-in-out", "ease-in", "linear"].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          {values.easing === "spring" && (
            <>
              <SpringCurve values={values} />
              {(
                [
                  ["stiffness", "刚度", 80, 480, 5, 260],
                  ["damping", "阻尼", 8, 40, 1, 24],
                  ["mass", "质量", 0.5, 2, 0.1, 1],
                ] as const
              ).map(([key, label, min, max, step, fallback]) => (
                <label key={key}>
                  {label}
                  <input
                    type="range"
                    aria-label={label}
                    min={min}
                    max={max}
                    step={step}
                    style={percent(values[key] ?? fallback, min, max)}
                    value={values[key] ?? fallback}
                    onChange={(e) => change({ [key]: e.target.valueAsNumber })}
                  />
                  <output>{values[key] ?? fallback}</output>
                </label>
              ))}
              <p className="minor">
                弹簧参数映射为 CSS
                缓动曲线。只影响已有过渡，不改手势和脚本动画。
              </p>
            </>
          )}
          <div className="row colors">
            {(["color", "background"] as const).map((key) => (
              <label key={key}>
                {key === "color" ? "文字" : "背景"}
                <input
                  data-transparent={
                    !values[key] && computed[key] === "rgba(0, 0, 0, 0)"
                  }
                  type="color"
                  title={values[key] ?? computed[key]}
                  value={values[key] ?? hex(computed[key])}
                  onChange={(e) => change({ [key]: e.target.value })}
                />
              </label>
            ))}
          </div>
        </fieldset>
      </details>
      {total > 0 &&
        actions &&
        createPortal(
          <div className="draw-footer edit-footer">
            <div className="row">
              <button
                disabled={!total}
                onClick={() => {
                  last.current = {};
                  setValues({});
                  cancelAnimationFrame(pending.current);
                  send({ type: "resetAdjustments" });
                }}
              >
                重置参数
              </button>
              <button
                className="solid grow"
                disabled={!total}
                onClick={() => {
                  cancelAnimationFrame(pending.current);
                  send({ type: "adjust", values });
                  send({ type: "saveAdjustments" });
                }}
              >
                保存为候选
              </button>
            </div>
            <p className="minor">
              已调整 {total} 项 · 保存后可审查，项目尚未写回
            </p>
          </div>,
          actions,
        )}
    </section>
  );
}
