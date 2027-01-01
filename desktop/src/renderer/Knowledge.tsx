import { FitView, ScanPanel } from "./ScanPanel";
import { useState, useEffect, useRef } from "react";
import {
  BookOpen,
  ChevronRight,
  ArrowLeft,
  Search,
  X,
  Check,
  SlidersHorizontal,
  ChevronLeft,
} from "lucide-react";
import {
  kinds,
  type Kind,
  type Entry,
  type Assessment,
  type Lookup,
  type Advice,
  type DecisionRecord,
} from "../shared/knowledge";
import { useLab, IconButton } from "./ui";
import { Basis, RecordView, type Visit } from "./DecisionView";
import "./knowledge.css";

const ask = window.workbench.research;
const clean = (e: unknown) => String(e).replace(/^.*Error: /, "");
function SkillRun({ entry }: { entry: Entry }) {
  const { state, open } = useLab();
  const [run, setRun] = useState<Advice>();
  const [busy, setBusy] = useState(false);
  const [attached, setAttached] = useState(false);
  const [error, setError] = useState("");
  const submit = async () => {
    setBusy(true);
    setError("");
    setAttached(false);
    setRun(undefined);
    try {
      setRun(await ask({ op: "run", id: entry.id }));
    } catch (e) {
      setError(clean(e));
    } finally {
      setBusy(false);
    }
  };
  const disabled =
    !!entry.unavailable ||
    !state.target ||
    state.connection.phase !== "online" ||
    !!state.demo;
  return (
    <div className="kb-run">
      {[
        "skill/design-loop",
        "skill/visual-critic",
        "skill/art-direction",
      ].includes(entry.id) &&
        state.active && (
          <button className="text-action" onClick={() => open("quality")}>
            打开设计简报与独立看图评审
          </button>
        )}
      <p>仅发送选区结构、样式测量和所选设计资料。没有原始截图和表单内容。</p>
      <div className="kb-actions">
        {busy ? (
          <button onClick={() => void ask({ op: "cancel" })}>取消分析</button>
        ) : (
          <button
            className="kb-primary"
            disabled={disabled}
            onClick={() => void submit()}
          >
            用 Codex 分析选区
          </button>
        )}
      </div>
      {busy && <p role="status">本机 Codex 正在分析…</p>}
      {!state.target && <small>挂载项目并拾取部件后可运行。</small>}
      {state.connection.phase !== "online" && (
        <small>等待本机 Codex 连接。</small>
      )}
      {error && <p role="alert">{error}</p>}
      {run && (
        <div className="kb-answer" data-turn={run.turn}>
          <h3>建议</h3>
          <p>{run.proposal}</p>
          <h3>依据</h3>
          <p>{run.reason}</p>
          <h3>避免</h3>
          <p>{run.avoid}</p>
          <h3>复验</h3>
          <p>{run.verify}</p>
          <small>
            {run.model} · {run.tokens} tokens · {run.turn}
          </small>
          <div className="kb-actions">
            <button
              disabled={attached}
              onClick={() =>
                void ask({ op: "attach", id: run.turn })
                  .then(() => setAttached(true))
                  .catch((e) => setError(clean(e)))
              }
            >
              {attached ? "已加入本组选区与参考" : "带入下一轮源码抽卡"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
function Reading({ entry, visit }: { entry: Entry; visit: Visit }) {
  const { state, send } = useLab();
  const [more, setMore] = useState(false);
  const film = useRef<HTMLVideoElement>(null);
  const chosen =
    entry.kind === "组件"
      ? state.references.includes(entry.id)
      : state.methods.includes(entry.id);
  const runnable = !!state.target && state.server === "ready" && !state.picking;
  const canApply = ["规则", "动效", "配方", "组件"].includes(entry.kind);
  const id = entry.id;
  const demo =
    (!state.active || state.server === "ready") &&
    !state.picking &&
    state.task?.status !== "running";
  function select() {
    if (entry.kind === "组件") {
      send({ type: "reference", id });
      return;
    }
    if (!chosen && state.track === "quick")
      send({ type: "track", track: "source" });
    send({ type: "method", id });
  }
  return (
    <article data-entry={entry.id}>
      <small>
        {entry.kind}　/　{entry.kind === "上游" ? "只读索引" : entry.id}
      </small>
      <h2>{entry.title}</h2>
      <p className="kb-summary">{entry.summary}</p>
      {entry.fit && <FitView match={entry.fit} visit={visit} />}
      {entry.unavailable && <p role="alert">{entry.unavailable}</p>}
      {entry.block && canApply && <p className="kb-caution">{entry.block}</p>}
      {entry.kind === "Skills" && <SkillRun entry={entry} />}
      {(canApply || entry.demo) && (
        <div className="kb-actions">
          {canApply && (
            <button
              className="kb-primary"
              disabled={!runnable || (!!entry.block && !chosen)}
              onClick={select}
              aria-pressed={chosen}
            >
              {chosen ? (
                <>
                  <Check size={14} />
                  已带入 · 移除
                </>
              ) : !runnable ? (
                "拾取后可带入"
              ) : entry.kind === "组件" ? (
                "选为参考组件"
              ) : (
                "带入当前选区"
              )}
            </button>
          )}
          {entry.demo && (
            <button disabled={!demo} onClick={() => send({ type: "demo", id })}>
              {entry.kind === "组件" ? "试用组件" : "试用正例"}
            </button>
          )}
          {entry.demo && entry.kind !== "组件" && (
            <button
              disabled={!demo}
              onClick={() => send({ type: "demo", id: id + "/compare" })}
            >
              对照反例
            </button>
          )}
        </div>
      )}
      {!state.active && canApply && (
        <p className="minor">
          可直接试用示例。挂载项目并拾取部件后，回到这里带入设计。
        </p>
      )}
      {entry.film && (
        <>
          <video
            ref={film}
            muted
            controls
            playsInline
            preload="metadata"
            aria-label="动效操作回放"
            src={entry.film}
          />
          <div className="kb-actions">
            {[0.5, 1].map((speed) => (
              <button
                key={speed}
                onClick={() => {
                  if (film.current) {
                    film.current.playbackRate = speed;
                    film.current.currentTime = 0;
                    void film.current.play();
                  }
                }}
              >
                {speed === 1 ? "原速回放" : "半速回放"}
              </button>
            ))}
          </div>
        </>
      )}
      {entry.sections
        .filter((s) => s.title !== "条目 ID")
        .map((s, i) =>
          i < 2 && s.text.length < 700 ? (
            <div key={s.title}>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ) : (
            <details key={s.title} open={entry.kind === "规范" && i === 1}>
              <summary>{s.title}</summary>
              <p>{s.text}</p>
            </details>
          ),
        )}
      {entry.prompt && (
        <details>
          <summary>可复用的设计说明</summary>
          <p>{entry.prompt}</p>
        </details>
      )}
      {entry.code && (
        <details>
          <summary>查看案例代码</summary>
          <pre>{entry.code}</pre>
        </details>
      )}
      {!!entry.links.length && (
        <>
          <h3>关联资料 · {entry.links.length}</h3>
          {entry.links.slice(0, more ? undefined : 10).map((x) => (
            <button
              className="kb-option"
              key={x.id}
              data-related={x.id}
              onClick={() => visit(x.id)}
            >
              <b>{x.title}</b>
              <span>
                {x.kind} · {x.reason}
              </span>
            </button>
          ))}
          {entry.links.length > 10 && !more && (
            <button className="text-action" onClick={() => setMore(true)}>
              展开全部关联
            </button>
          )}
        </>
      )}
    </article>
  );
}
export function Knowledge({ visible }: { visible: boolean }) {
  const { state, open, jump, send } = useLab();
  const [kind, setKind] = useState<Kind>();
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(24);
  const [results, setResults] = useState<Lookup>();
  const [trail, setTrail] = useState<string[]>([]);
  const [entry, setEntry] = useState<Entry>();
  const [review, setReview] = useState<Assessment>();
  const [record, setRecord] = useState<DecisionRecord>();
  const [error, setError] = useState("");
  const scroll = useRef<HTMLDivElement>(null);
  const last = useRef<{ key: string; offset: number }[]>([]);
  const id = trail.at(-1);
  const visit = (value: string) => {
    last.current.push({
      key: id ?? "",
      offset: scroll.current?.scrollTop ?? 0,
    });
    setTrail((t) => [...t, value]);
    setError("");
  };
  const back = () => {
    setTrail((t) => t.slice(0, -1));
    setError("");
  };
  const clear = () => {
    setTrail([]);
    setError("");
    last.current = [];
  };
  useEffect(() => {
    if (jump) {
      setTrail([jump.id]);
      last.current = [];
    }
  }, [jump]);
  useEffect(() => {
    if (!visible || id) return;
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    const load = async (attempt = 0) => {
      try {
        const response = await ask({ op: "search", query, kind, limit });
        if (!alive) return;
        setError("");
        setResults(response);
        if (
          !response.ready &&
          response.mode.startsWith("正在") &&
          attempt < 120
        )
          timer = setTimeout(() => void load(attempt + 1), 850);
      } catch (e) {
        if (alive) setError(clean(e));
      }
    };
    timer = setTimeout(() => void load(), 100);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [visible, id, query, kind, limit]);
  const identity = [
    state.active,
    state.target?.selector,
    state.target?.meaning?.scanKey,
    state.url,
    state.current,
    ...state.properties,
    ...state.references,
    ...state.methods,
    state.locks.length,
    state.history.length,
  ].join("|");
  useEffect(() => {
    if (!visible) return;
    let alive = true;
    const handle = (e: unknown) => {
      if (alive) setError(clean(e));
    };
    if (id === "assess")
      void ask({ op: "assess" })
        .then((r) => {
          if (alive) setReview(r);
        })
        .catch(handle);
    else if (id?.startsWith("decision/"))
      void ask({ op: "record", id: id.slice(9) })
        .then((r) => {
          if (alive) setRecord(r);
        })
        .catch(handle);
    else if (id && id !== "scan")
      void ask({ op: "read", id })
        .then((r) => {
          if (alive) setEntry(r);
        })
        .catch(handle);
    return () => {
      alive = false;
    };
  }, [visible, id, identity]);
  useEffect(() => {
    if (!visible || !scroll.current) return;
    const prev = last.current.at(-1);
    const restore =
      prev?.key === (id ?? "") && last.current.length === trail.length + 1;
    const offset = restore ? last.current.pop()!.offset : 0;
    const timer = requestAnimationFrame(() => {
      if (scroll.current) scroll.current.scrollTop = offset;
    });
    return () => cancelAnimationFrame(timer);
  }, [visible, id, trail.length]);
  const leave = () => {
    if (state.demo) send({ type: "endDemo" });
    open("design");
  };
  const reset = () => {
    setKind(undefined);
    setQuery("");
    setLimit(24);
    clear();
  };
  const prior = state.versions.filter((v) => v.hasDecision);
  const title =
    id === "scan"
      ? "项目扫描"
      : id === "assess"
        ? "选用依据"
        : id?.startsWith("decision/")
          ? "决策记录"
          : "知识库";
  if (!visible) return null;
  return (
    <aside
      className="inspector knowledge"
      aria-label="设计知识库"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          if (id) back();
          else leave();
        }
      }}
    >
      <header>
        {id ? (
          <IconButton label="返回上一级" icon={ArrowLeft} onClick={back} />
        ) : (
          <BookOpen size={17} />
        )}
        <strong>{title}</strong>
        <span className="grow" />
        {id && (
          <button className="text-action" onClick={clear}>
            全部资料
          </button>
        )}
        <IconButton label="关闭知识库" icon={X} onClick={leave} />
      </header>
      {!id && (
        <div className="kb-tools">
          <label>
            <Search size={16} />
            <input
              aria-label="搜索设计知识"
              placeholder="描述问题，或查名称、动作、组件 ID"
              maxLength={150}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setLimit(24);
                if (scroll.current) scroll.current.scrollTop = 0;
              }}
            />
            {query && (
              <button aria-label="清除关键词" onClick={() => setQuery("")}>
                <X size={14} />
              </button>
            )}
          </label>
          <nav aria-label="资料类型">
            {[undefined, ...kinds].map((name) => (
              <button
                key={name ?? "all"}
                aria-pressed={name === kind}
                onClick={() => {
                  setKind(name);
                  setLimit(24);
                  if (scroll.current) scroll.current.scrollTop = 0;
                }}
              >
                {name ?? "全部"}
              </button>
            ))}
          </nav>
          <div className="kb-count">
            <span>{results?.mode ?? "载入本地索引…"}</span>
            <span>{results?.total ?? 0} 项</span>
          </div>
        </div>
      )}
      <div className="kb-scroll" ref={scroll}>
        {error && <p role="alert">{error}</p>}
        {id === "scan" ? (
          <ScanPanel key={state.active ?? "no-project"} visit={visit} />
        ) : id === "assess" && review ? (
          <>
            <h2>{state.target?.label ?? "选择部件"}</h2>
            <Basis visit={visit} review={review} />
          </>
        ) : id?.startsWith("decision/") && record?.id === id.slice(9) ? (
          <RecordView key={id} visit={visit} row={record} onSaved={setRecord} />
        ) : id ? (
          entry?.id === id && <Reading key={id} entry={entry} visit={visit} />
        ) : (
          <>
            {!!prior.length && (
              <details>
                <summary>本页设计记录 · {prior.length}</summary>
                {prior.map((v) => (
                  <button
                    className="kb-option"
                    key={v.id}
                    data-decision={v.id}
                    onClick={() => visit("decision/" + v.id)}
                  >
                    {v.name} · {v.created.slice(5, 16)}
                  </button>
                ))}
              </details>
            )}
            {!query && !kind && (
              <>
                <div className="kb-start">
                  <strong>从设计问题出发</strong>
                  <div className="kb-chips">
                    {["图片突然换了", "文字在跳", "连续切换"].map((q) => (
                      <button key={q} onClick={() => setQuery(q)}>
                        {q}
                      </button>
                    ))}
                  </div>
                  <button onClick={() => visit("docs/DESIGN_CONSTITUTION.md")}>
                    设计决策宪章 V2 <ChevronRight size={14} />
                  </button>
                </div>
              </>
            )}
            {results?.hits.map((hit) => (
              <button
                className="kb-hit"
                key={hit.id}
                data-hit={hit.id}
                onClick={() => visit(hit.id)}
              >
                <span>{hit.kind}</span>
                <div>
                  <b>{hit.title}</b>
                  <p>{hit.summary}</p>
                  {query && (
                    <small>
                      {hit.reason}
                      {hit.score ? " · 相似度 " + hit.score.toFixed(3) : ""}
                    </small>
                  )}
                </div>
                <ChevronRight size={15} />
              </button>
            ))}
            {results && results.total > limit && (
              <button className="kb-more" onClick={() => setLimit(limit + 36)}>
                再看 {Math.min(36, results.total - limit)} 项
              </button>
            )}
            {results?.total === 0 && (
              <div className="kb-empty">
                <h2>没有可靠匹配</h2>
                <p>试试描述触发动作或控件类型，或放宽筛选。已选参考会保留。</p>
                <button className="text-action" onClick={reset}>
                  清除筛选
                </button>
              </div>
            )}
          </>
        )}
      </div>
      {state.active && (
        <footer>
          <button
            onClick={() => visit("assess")}
            disabled={!state.target || id === "assess"}
          >
            <SlidersHorizontal size={15} />
            选用依据
          </button>
          <button onClick={leave}>
            <ChevronLeft size={15} />
            返回抽卡 · {state.methods.length} 方法 / {state.references.length}{" "}
            组件
          </button>
        </footer>
      )}
    </aside>
  );
}
