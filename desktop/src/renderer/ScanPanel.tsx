import { useState, useEffect, useRef } from "react";
import {
  RefreshCw,
  ScanSearch,
  ArrowUpRight,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useLab } from "./ui";
import type { Match, Analysis, ScanView, Definition } from "../shared/scan";
import "./scan.css";
type Visit = (id: string) => void;
const join = (rows: string[]) => rows.join("、") || "未识别";
function Metadata({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="scan-meta">
      {rows.map(([title, detail]) => (
        <div key={title}>
          <dt>{title}</dt>
          <dd>{detail}</dd>
        </div>
      ))}
    </dl>
  );
}
function Props({
  definition: d,
}: {
  definition: Pick<
    Definition,
    "props" | "events" | "states" | "slots" | "imports" | "usages" | "routes"
  >;
}) {
  return (
    <Metadata
      rows={[
        [
          "属性",
          d.props
            .map(
              (p) =>
                p.name +
                (p.required === true ? "*" : "") +
                (p.options.length
                  ? " · " + p.options.join(" / ")
                  : p.type !== "推断"
                    ? " · " + p.type
                    : ""),
            )
            .join("，") || "未确认",
        ],
        ["事件", join(d.events)],
        ["状态", join(d.states)],
        ["槽位", join(d.slots)],
        ["引用依赖", join(d.imports)],
        ["推断路由", join(d.routes)],
        [
          "调用点",
          d.usages
            .map((u) => u.file + ":" + u.line + " · " + u.caller)
            .join("\n") || "无可解析的静态调用",
        ],
      ]}
    />
  );
}
export function FitView({ match, visit }: { match: Match; visit: Visit }) {
  const { catalog } = useLab();
  return (
    <section className="fit-view" data-verdict={match.verdict}>
      <div className="scan-line">
        <strong>当前选区</strong>
        <span className="scan-status" data-pass={match.verdict}>
          {match.verdict}
        </span>
      </div>
      <p>{match.plan}</p>
      <small>前置条件 · {join(match.needs)}</small>
      <details>
        <summary>逐项检查 · {match.gates.length} 项</summary>
        {match.gates.map((g) => (
          <div key={g.area} className="scan-gate">
            <b>{g.area}</b>
            <span className="scan-status" data-pass={g.status}>
              {g.status}
            </span>
            <p>{g.detail}</p>
          </div>
        ))}
      </details>
      {!!match.handlers.length && (
        <>
          <h3>关联处理器</h3>
          <div className="kb-chips">
            {match.handlers.map((id) => (
              <button key={id} data-handler={id} onClick={() => visit(id)}>
                {catalog.find((c) => c.id === id)?.name ?? id}
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
export function MeaningView({
  analysis,
  visit,
  history = false,
}: {
  analysis: Analysis;
  visit: Visit;
  history?: boolean;
}) {
  const { methods } = useLab();
  const { meaning: m, matches } = analysis;
  const [busy, setBusy] = useState(false);
  const [fresh, setFresh] = useState<Analysis>();
  const [error, setError] = useState("");
  const current =
    fresh?.meaning.scanKey === analysis.meaning.scanKey ? fresh : analysis;
  const detail = current.meaning;
  const refresh = async () => {
    setBusy(true);
    setError("");
    try {
      const data = await window.workbench.research({
        op: "scan",
        refresh: true,
      });
      setFresh(data.selection);
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="meaning" data-semantic={detail.family}>
      <div className="scan-line">
        <strong>{detail.family}</strong>
        <span
          className="scan-status"
          data-pass={detail.confidence === "高" ? "通过" : "未知"}
        >
          {detail.confidence}置信度
        </span>
        {!history && (
          <button onClick={refresh} disabled={busy} aria-label="刷新实际观察">
            <RefreshCw className={busy ? "spin" : ""} size={14} />
            刷新观察
          </button>
        )}
      </div>
      {error && <p role="alert">{error}</p>}
      {detail.definition && (
        <div className="semantic-title">
          <b>{detail.definition.owner}</b>
          <code>
            {detail.definition.file}:{detail.definition.line}
          </code>
        </div>
      )}
      <p className="scan-trace">实测 / 源码事实</p>
      {detail.evidence.map((v) => (
        <p key={v}>{v}</p>
      ))}
      {!!detail.alternatives.length && (
        <details open>
          <summary>有多个候选定义</summary>
          {detail.alternatives.map((a, i) => (
            <p key={i}>
              {a.owner}　{a.file}:{a.line}
            </p>
          ))}
        </details>
      )}
      <div className="scan-note">
        <strong>{detail.shared ? "可能有共享影响" : "影响范围待复核"}</strong>
        <p>{join(detail.routes)}</p>
        {detail.inferences.map((v) => (
          <p key={v}>{v}</p>
        ))}
      </div>
      <details>
        <summary>组件接口与调用 · {detail.usages.length} 处</summary>
        <Props definition={detail} />
      </details>
      <details>
        <summary>设计变量与局部样式 · {detail.tokens.length}</summary>
        {detail.tokens.length ? (
          detail.tokens.map((token) => (
            <div className="drift" key={token.name}>
              <b>
                {token.name}　{token.current}
              </b>
              <p>
                {token.reason}　{token.token}
              </p>
              <small>{token.source}</small>
            </div>
          ))
        ) : (
          <p>当前选择器没有能安全对应的局部声明。</p>
        )}
      </details>
      <details className="fit-table">
        <summary>
          配方兼容性 · {matches.filter((x) => x.verdict === "通过").length} /{" "}
          {matches.length} 可用
        </summary>
        <p>通过代表满足迁移前置条件，仍需在真实页面验收。</p>
        {current.matches.map((match) => (
          <button
            key={match.id}
            data-fit={match.id}
            className="scan-result"
            onClick={() => visit(match.id)}
          >
            <span className="scan-status" data-pass={match.verdict}>
              {match.verdict}
            </span>
            <span>
              <b>
                {methods
                  .find((x) => x.id === match.id)
                  ?.title.split(" · ")
                  .at(-1) ?? match.id}
              </b>
              <small>{match.plan}</small>
            </span>
          </button>
        ))}
      </details>
      <div className="scan-line">
        <small>快照 {m.scanKey.slice(0, 10)}</small>
        {history ? (
          <small>历史判断 · 关联资料按当前选区复核</small>
        ) : (
          <button onClick={() => visit("scan")}>
            项目扫描 <ArrowUpRight size={14} />
          </button>
        )}
      </div>
    </section>
  );
}
const tabs = ["组件", "路由", "设计变量", "依赖"] as const;
export function ScanPanel({ visit }: { visit: Visit }) {
  const { state, send, open } = useLab();
  const [payload, setPayload] = useState<ScanView>();
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("");
  const [limit, setLimit] = useState(24);
  const [tab, setTab] = useState<(typeof tabs)[number]>("组件");
  const [route, setRoute] = useState("");
  const request = useRef(0);
  const load = async (refresh: boolean) => {
    const seq = ++request.current;
    setBusy(true);
    setError("");
    try {
      const value = await window.workbench.research({ op: "scan", refresh });
      if (request.current === seq) setPayload(value);
    } catch (e) {
      if (seq === request.current)
        setError(String(e).replace(/^.*Error: /, ""));
    } finally {
      if (seq === request.current) setBusy(false);
    }
  };
  useEffect(() => {
    void load(false);
    return () => {
      request.current++;
    };
  }, [state.active, state.url, state.current, state.target?.selector]);
  const report = payload?.report;
  const words = filter.trim().toLowerCase().split(/\s+/);
  const match = (...values: string[]) =>
    words.every((w) => values.some((v) => v.toLowerCase().includes(w)));
  const results = report
    ? tab === "组件"
      ? report.definitions
          .filter(
            (d) =>
              (!route || d.routes.includes(route)) &&
              match(
                d.name,
                d.file,
                d.family,
                ...d.events,
                ...d.states,
                ...d.slots,
                ...d.props.map((p) => p.name),
              ),
          )
          .sort(
            (a, b) =>
              Number(b.file === payload.selection?.meaning.definition?.file) -
                Number(
                  a.file === payload.selection?.meaning.definition?.file,
                ) || b.usages.length - a.usages.length,
          )
          .map((d) => (
            <details key={d.id} data-definition={d.id}>
              <summary>
                <b>{d.name}</b>　{d.family}{" "}
                <small>{d.usages.length} 处调用</small>
              </summary>
              <code>
                {d.file}:{d.line}
              </code>
              <Props definition={d} />
              <small>文件摘要　{d.digest}</small>
            </details>
          ))
      : tab === "路由"
        ? report.routes
            .filter((r) => match(r.route, r.file))
            .map((r) => (
              <div className="scan-route" key={r.route + r.file}>
                <b>{r.route}</b>
                <p>
                  {r.source} · {r.file}:{r.line}
                </p>
                <button
                  className="text-action"
                  onClick={() => {
                    setTab("组件");
                    setFilter("");
                    setRoute(r.route);
                    setLimit(24);
                  }}
                >
                  查看关联组件 <ArrowUpRight size={14} />
                </button>
              </div>
            ))
        : tab === "设计变量"
          ? report.tokens
              .filter((v) =>
                match(v.name, v.value, v.category, v.file, v.theme),
              )
              .map((v, i) => (
                <details key={i}>
                  <summary>
                    {/^#[\da-f]{3,8}$/i.test(v.value) && (
                      <i style={{ backgroundColor: v.value }} />
                    )}
                    <b>{v.name}</b>　{v.value}
                  </summary>
                  <p>
                    {v.category} · {v.theme} · {v.uses} 次使用
                  </p>
                  <code>
                    {v.file}:{v.line}
                  </code>
                </details>
              ))
          : report.dependencies
              .filter((d) => match(d.kind, d.version, d.name))
              .map((d) => (
                <div className="scan-package" key={d.name}>
                  <small>{d.kind}</small>
                  <b>{d.name}</b>
                  <code>{d.version}</code>
                </div>
              ))
    : [];
  const project = state.projects.find((p) => p.id === state.active);
  return (
    <section className="scan-panel" aria-busy={busy}>
      <div className="scan-line">
        <b>{project?.name ?? "未挂载项目"}</b>
        <button disabled={busy} onClick={() => void load(true)}>
          <RefreshCw size={14} className={busy ? "spin" : ""} />
          {busy ? "正在扫描" : "重新扫描"}
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
      {!report && busy && (
        <div className="scan-placeholder">
          <ScanSearch size={25} />
          <p>只读解析本机项目…</p>
        </div>
      )}
      {report && payload && (
        <div data-project-scan={report.key}>
          <p>
            {report.framework} · {report.language.join(" / ")} ·{" "}
            {payload.context}
          </p>
          <div className="scan-totals">
            {tabs.map((label, i) => (
              <button
                key={label}
                aria-pressed={tab === label}
                onClick={() => {
                  setTab(label);
                  setFilter("");
                  setRoute("");
                  setLimit(24);
                }}
              >
                <b>
                  {
                    [
                      report.definitions.length,
                      report.routes.length,
                      report.tokens.length,
                      report.dependencies.length,
                    ][i]
                  }
                </b>
                {label}
              </button>
            ))}
          </div>
          <details className="scan-coverage">
            <summary>
              <ShieldCheck size={15} />
              {report.coverage} · {report.files} / {report.eligible} 文件{" "}
              {report.warnings.length
                ? " · " + report.warnings.length + " 条提示"
                : ""}
            </summary>
            <Metadata
              rows={[
                ["扫描时间", new Date(report.scannedAt).toLocaleString()],
                ["技术栈", join(report.tools)],
                ["样式方案", join(report.styling)],
                ["主题提供器", join(report.providers)],
                ["跳过", report.ignored + " 个非目标文件"],
                ["文件引用", String(report.links.length)],
                ["版本", report.revision],
                ["摘要", report.key],
              ]}
            />
            {[...report.warnings, ...report.limitations].map((text, i) => (
              <p key={i}>{text}</p>
            ))}
          </details>
          {payload.selection ? (
            <button className="scan-current" onClick={() => visit("assess")}>
              <span>
                <b>
                  {payload.selection.meaning.family} ·{" "}
                  {payload.selection.meaning.definition?.owner ?? "待定位"}
                </b>
                <small>查看选区事实与配方</small>
              </span>
              <ArrowUpRight size={16} />
            </button>
          ) : (
            <button
              className="scan-current"
              disabled={state.server !== "ready" || !!state.demo}
              onClick={() => {
                open("design");
                send({ type: "pick" });
              }}
            >
              <span>
                <b>拾取部件，对照源码</b>
                <small>也可按住 ⌥ 点选网页，或用右键菜单</small>
              </span>
              <ScanSearch size={17} />
            </button>
          )}
          <label className="scan-search">
            <Search size={15} />
            <input
              aria-label="检索项目扫描结果"
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value);
                setLimit(24);
              }}
              placeholder={"搜索" + tab + "名称、类型、文件…"}
            />
          </label>
          <div className="scan-line">
            <small>
              {tab} · {results.length} 项
            </small>
            {(route || filter) && (
              <button
                onClick={() => {
                  setRoute("");
                  setFilter("");
                }}
              >
                清空筛选 {route}
              </button>
            )}
          </div>
          {results.slice(0, limit)}
          {!results.length && <p>没有匹配项。可清空筛选或更新项目扫描。</p>}
          {results.length > limit && (
            <button className="kb-more" onClick={() => setLimit(limit + 36)}>
              继续显示 · 还有 {results.length - limit} 项
            </button>
          )}
        </div>
      )}
    </section>
  );
}
