import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Camera,
  Eye,
  Copy,
  LoaderCircle,
  FileCheck2,
  FolderOpen,
  Plug,
  ShieldCheck,
  Square,
  Play,
  ChevronRight,
} from "lucide-react";
import { IconButton, useLab } from "./ui";
import {
  newBrief,
  type VisualBrief,
  type LoopRun,
  type FrameSet,
  type QualityAction,
  type QualityState,
  type McpInfo,
} from "../shared/quality";
import "./quality.css";
const api = window.workbench;
type Act = (op: QualityAction) => Promise<QualityState | undefined>;
const verdicts = {
  KEEP: "保留方向",
  IMPROVE: "建议改进",
  BLOCKED: "门槛未通过",
  REWORK: "需调整方向",
  INSUFFICIENT_EVIDENCE: "证据不足",
};
const gates = {
  business: "业务",
  keyboard: "键盘",
  motion: "减弱动态",
  responsive: "排版",
  runtime: "运行",
};
const statuses = {
  PASS: "通过",
  FAIL: "失败",
  UNKNOWN: "未知",
  "N/A": "不适用",
};
const stages = {
  initial: "首次评审",
  better: "有改善",
  flat: "变化有限",
  regressed: "出现退化",
};
const fieldNames = {
  task: "目标任务",
  audience: "受众与场景",
  anchor: "主视觉与层级",
  direction: "排版、颜色与密度",
  preserve: "必须保留",
  interaction: "操作与反馈",
};
const textError = (e: unknown) =>
  String(e)
    .replace(/^.*Error: /, "")
    .slice(0, 260);
function Still({
  run,
  round,
  frame,
  label,
}: {
  run: string;
  round: string;
  frame: string;
  label: string;
}) {
  const [data, setData] = useState(""),
    [error, setError] = useState("");
  useEffect(() => {
    let alive = true;
    setData("");
    setError("");
    api
      .still(run, round, frame)
      .then((v) => {
        if (alive) setData(v);
      })
      .catch((e) => {
        if (alive) setError(textError(e));
      });
    return () => {
      alive = false;
    };
  }, [run, round, frame]);
  return data ? (
    <img src={data} alt={label} />
  ) : (
    <p>{error || "载入本机截图…"}</p>
  );
}
function Evidence({
  run,
  row,
  index,
}: {
  run: LoopRun;
  row: FrameSet;
  index: number;
}) {
  const [chosen, select] = useState("wide"),
    [side, setSide] = useState<"before" | "after" | "pair">("after"),
    [zoom, setZoom] = useState(false);
  const previous = run.rounds[index - 1];
  const matched = previous?.frames.some((img) => img.id === chosen);
  const active = row.frames.find((f) => f.id === chosen)!;
  return (
    <div className="proof-strip">
      <div className="q-line">
        <strong>浏览器实拍</strong>
        <small>
          {active?.width} × {active?.height}
        </small>
        <span className="grow" />
        <button className="text-action" onClick={() => setZoom(!zoom)}>
          {zoom ? "适应宽度" : "查看原尺寸"}
        </button>
      </div>
      <nav className="q-options" aria-label="证据画面">
        {row.frames.map((f) => (
          <button
            key={f.id}
            data-proof={f.id}
            aria-pressed={chosen === f.id}
            title={f.title}
            onClick={() => {
              select(f.id);
              setSide("after");
            }}
          >
            {
              {
                wide: "首屏",
                compact: "1280",
                scroll: "滚动",
                full: "全页",
                focus: "焦点",
                reduced: "减弱动态",
                target: "选区",
              }[f.id]
            }
          </button>
        ))}
      </nav>
      {matched && (
        <div className="q-options" aria-label="同视口对照">
          {(["before", "after", "pair"] as const).map((k) => (
            <button
              key={k}
              aria-pressed={side === k}
              onClick={() => setSide(k)}
            >
              {{ before: "上一轮", after: "本轮", pair: "前后并排" }[k]}
            </button>
          ))}
        </div>
      )}
      <div
        className="proof-images"
        data-zoom={zoom}
        data-pair={side === "pair"}
      >
        {matched && side !== "after" && (
          <Still
            run={run.id}
            round={previous!.id}
            frame={chosen}
            label="上一轮画面"
          />
        )}
        {side !== "before" && (
          <Still
            run={run.id}
            round={row.id}
            frame={chosen}
            label={"本轮画面 · " + active?.title}
          />
        )}
      </div>
      <details>
        <summary>采集范围与检查</summary>
        {row.facts.map((f) => (
          <p key={f.width}>
            {f.width} × {f.height} · 遮蔽 {f.masked} 项 · 溢出 {f.overflow}px ·{" "}
            {f.focused ? "观察到焦点" : "焦点未确认"} · 损坏图片 {f.broken} ·
            错误 {f.errors}
          </p>
        ))}
        {row.warnings.map((w) => (
          <p key={w}>{w}</p>
        ))}
        {row.scope.map((z) => (
          <p key={z.key}>
            {z.key}　{z.kind} · {z.selector}
          </p>
        ))}
        {row.checks?.map((v) => (
          <p key={v.width + v.mode}>
            {v.width} · {v.mode === "reduce" ? "减弱动态" : "普通动态"} · 已测{" "}
            {v.tested} · 未知 {v.unknown} ·{" "}
            {v.issues.join("、") || "未检出阻断"}
          </p>
        ))}
        <small>本机采集 · SHA-256　{active?.hash}</small>
      </details>
    </div>
  );
}
function Result({
  run,
  row,
  act,
  busy,
}: {
  run: LoopRun;
  row: FrameSet;
  act: Act;
  busy: boolean;
}) {
  const { state, send, open } = useLab();
  const [selected, choose] = useState<number[]>([]);
  const review = row.critique!;
  const current =
    state.cards.find((c) => c.id === state.current)?.versionId ??
    (state.current === "original" ? (state.appliedVersion ?? "original") : "");
  const same = current === row.version;
  return (
    <section className="q-result" data-verdict={review.verdict}>
      <div className="q-line">
        <strong>{verdicts[review.verdict]}</strong>
        <small>{stages[review.progress]} · 独立会话</small>
      </div>
      <p>{review.summary}</p>
      <div className="q-gates">
        {Object.entries(review.gates).map(([id, v]) => (
          <span key={id} data-gate={v}>
            {gates[id as keyof typeof gates]} {statuses[v]}
          </span>
        ))}
      </div>
      {review.preserve.length > 0 && <p>保留　{review.preserve.join(" · ")}</p>}
      {!!review.previous.length && (
        <details open>
          <summary>上一轮复验</summary>
          {review.previous.map((p) => (
            <p key={p.index}>
              #{p.index}{" "}
              {
                { open: "仍存在", partial: "部分改善", fixed: "已改善" }[
                  p.status
                ]
              }{" "}
              · {p.evidence}
            </p>
          ))}
        </details>
      )}
      {review.issues.map((f, i) => (
        <label className="q-finding" key={i}>
          <input
            type="checkbox"
            aria-label={"选择发现 " + (i + 1)}
            checked={selected.includes(i)}
            disabled={busy || !same}
            onChange={() =>
              choose(
                selected.includes(i)
                  ? selected.filter((k) => k !== i)
                  : [...selected, i],
              )
            }
          />
          <span>
            <small>
              {f.priority}　{f.frame} · {f.area} · {f.region}
            </small>
            <b>{f.issue}</b>
            <p>{f.impact}</p>
            <p>建议　{f.change}</p>
            <p>复验　{f.verify}</p>
            {row.notes
              ?.filter((n) => n.index === i)
              .map((n) => (
                <small key={n.no}>已转为评论 #{n.no}</small>
              ))}
          </span>
        </label>
      ))}
      {!same ? (
        <button
          className="soft"
          disabled={busy}
          onClick={() =>
            send({
              type: "design",
              action:
                row.version === "original"
                  ? { op: "root" }
                  : { op: "restore", id: row.version },
            })
          }
        >
          恢复对应版本
        </button>
      ) : (
        !!review.issues.length && (
          <button
            className="soft"
            disabled={!selected.length || busy}
            onClick={() =>
              void act({
                op: "sendToNotes",
                run: run.id,
                round: row.id,
                issues: selected,
              }).then((ok) => {
                if (ok) open("design");
              })
            }
          >
            加入网页走查 · {selected.length} 条
          </button>
        )
      )}
      {same && !row.rejected && !!review.issues.length && (
        <div className="q-line">
          <button
            className="soft"
            disabled={busy || selected.length !== 1}
            onClick={() =>
              void act({
                op: "focusFix",
                run: run.id,
                round: row.id,
                issue: selected[0]!,
              })
            }
          >
            仅修正所选项
          </button>
          <small>单独生成候选，不再送图</small>
        </div>
      )}
      <p className="q-dim">转入的评论默认不勾选。评审结论不代表人工批准。</p>
      <details>
        <summary>证据缺口与调用记录</summary>
        {review.gaps.map((g, i) => (
          <p key={i}>{g}</p>
        ))}
        <p>
          评审模型　{review.model} · {review.tokens} tokens
        </p>
        <code>
          评审　{review.thread}
          <br />
          回合　{review.turn}
          <br />
          版本　{row.version}
          <br />
          Skill　{review.guide}
        </code>
        {row.generation && (
          <code>
            生成　{row.generation.thread}
            <br />
            回合　{row.generation.turn}
          </code>
        )}
      </details>
    </section>
  );
}
function Mcp({ info, act }: { info: McpInfo; act: Act }) {
  const [code, setCode] = useState(false),
    [copy, setCopy] = useState("");
  return (
    <section className="q-mcp">
      <div className="q-line">
        <Plug size={18} />
        <h3>只读 MCP</h3>
        <span className="grow" />
        <small>
          {info.active
            ? "已启用 · " + info.connections + " 个客户端"
            : "未启用"}
        </small>
      </div>
      <p>
        供本机外部编辑器查询组件、规范、配方及本次授权的项目和选区。使用
        stdio，不开放网络端口。切换项目、页面、版本或选区会撤销连接。
      </p>
      <p>不提供宿主源码、截图、评论、任意文件读取、生成、写入或撤销接口。</p>
      {!info.active ? (
        <>
          <label className="q-consent">
            <input
              type="checkbox"
              checked={code}
              onChange={(e) => setCode(e.target.checked)}
            />
            另行允许查询已核准的组件库参考源码
          </label>
          <button
            className="solid"
            onClick={() =>
              void act({ op: "enable", source: code }).then(() => setCopy(""))
            }
          >
            启用本机只读连接
          </button>
        </>
      ) : (
        <>
          <div className="q-line">
            <b>范围 · {info.route}</b>
            <button
              className="soft"
              onClick={() =>
                void act({ op: "disable" }).then(() => setCode(false))
              }
            >
              撤销连接
            </button>
          </div>
          <code>
            项目 ID　{info.project}
            <br />
            快照　{info.snapshot}
            <br />
            {info.selection ?? "未指定选区"} ·{" "}
            {info.source ? "含许可范围内参考" : "仅元数据"}
          </code>
          <pre>
            {JSON.stringify({ mcpServers: { "ui-lab": info.config } }, null, 2)}
          </pre>
          <div className="q-line">
            {(["toml", "json"] as const).map((k) => (
              <button
                className="soft"
                key={k}
                onClick={() =>
                  void act({ op: "copy", format: k }).then((v) => {
                    if (v) setCopy(k);
                  })
                }
              >
                <Copy size={14} />
                {copy === k
                  ? "已复制"
                  : k === "toml"
                    ? "复制 Codex 配置"
                    : "复制 JSON"}
              </button>
            ))}
          </div>
        </>
      )}
      <details open>
        <summary>只读工具 · {info.tools.length}</summary>
        {info.tools.map((t) => (
          <code key={t}>{t}</code>
        ))}
      </details>
      <h3>最近调用</h3>
      {!info.calls.length && (
        <small>暂无调用，仅记录时间、工具名和状态。</small>
      )}
      {info.calls.toReversed().map((c, i) => (
        <p key={i}>
          <small>{new Date(c.at).toLocaleTimeString()}</small>　{c.tool} ·{" "}
          {c.code}
        </p>
      ))}
    </section>
  );
}
export function QualityPanel() {
  const { open, tab, state } = useLab();
  const [data, setData] = useState<QualityState>();
  const [brief, setBrief] = useState<VisualBrief>(newBrief);
  const [consent, setConsent] = useState(false),
    [error, setError] = useState(""),
    [round, setRound] = useState(-1),
    [loading, setLoading] = useState(false);
  const owner = useRef(""),
    sequence = useRef(0);
  const apply = useCallback((next: QualityState) => {
    if (next.controller !== owner.current) {
      owner.current = next.controller;
      setBrief(next.brief);
      setRound(-1);
      setConsent(false);
    }
    setData(next);
  }, []);
  const act: Act = useCallback(
    async (input) => {
      const seq = ++sequence.current;
      setLoading(true);
      setError("");
      try {
        const next = await api.quality(input);
        if (seq !== sequence.current) return;
        apply(next);
        if (input.op === "open") {
          setBrief(next.brief);
          setConsent(false);
          setRound(-1);
        }
        if (input.op === "capture") {
          setConsent(false);
          setRound(-1);
        }
        if (input.op === "review") setRound(-1);
        return next;
      } catch (e) {
        if (seq === sequence.current) setError(textError(e));
      } finally {
        if (seq === sequence.current) setLoading(false);
      }
    },
    [apply],
  );
  useEffect(() => {
    let live = true;
    const update = async () => {
      const seq = sequence.current;
      try {
        const next = await api.quality({ op: "status" });
        if (live && seq === sequence.current) apply(next);
      } catch (e) {
        if (live) setError(textError(e));
      }
    };
    void update();
    const timer = setInterval(() => void update(), 850);
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, [state.active, state.url, apply]);
  const run = data?.run,
    items = run?.rounds ?? [],
    index = round < 0 ? items.length - 1 : round,
    row = items[index];
  const locked = loading || !!data?.busy;
  const vision = state.connection.models.filter((m) => m.image !== false);
  const model =
    vision.find((m) => m.id === brief.model) ??
    vision.find((m) => m.default) ??
    vision[0];
  const settings = { ...brief, model: model?.id ?? "" };
  const changed =
    run &&
    Object.keys(settings).some(
      (k) =>
        settings[k as keyof VisualBrief] !== run.brief[k as keyof VisualBrief],
    );
  const valid =
    brief.task.trim().length >= 4 &&
    brief.direction.trim().length >= 4 &&
    !!model &&
    state.connection.phase === "online" &&
    state.server === "ready" &&
    (brief.range === "page" || !!state.target);
  const update = (patch: Partial<VisualBrief>) => {
    setBrief((v) => ({ ...v, ...patch }));
    setConsent(false);
  };
  const form = useRef<HTMLDetailsElement>(null);
  const mcp = tab === "mcp";
  return (
    <aside
      className="inspector quality-pane"
      aria-label={mcp ? "只读 MCP 面板" : "视觉评审面板"}
    >
      <header>
        <IconButton
          icon={ArrowLeft}
          label="返回设计面板"
          onClick={() => open("design")}
        />
        <strong>{mcp ? "只读 MCP" : "视觉评审"}</strong>
        <span className="grow" />
        <button
          className="text-action"
          onClick={() => open(mcp ? "quality" : "mcp")}
        >
          {mcp ? "视觉评审" : "只读 MCP"} <ChevronRight size={14} />
        </button>
      </header>
      <div className="quality-scroll">
        {error && <p role="alert">{error}</p>}
        {!data ? (
          <p>正在读取项目…</p>
        ) : mcp ? (
          <Mcp info={data.mcp} act={act} />
        ) : (
          <>
            <div className="q-line">
              <span className="q-tag">
                {state.projects.find((p) => p.id === state.active)?.route}
              </span>
              <small>本机采集　/　独立评审　/　隔离修正</small>
            </div>
            <details ref={form} className="q-form" open={!row || !!changed}>
              <summary>
                设计简报 {run && <small>· {run.briefId.slice(0, 8)}</small>}
              </summary>
              <fieldset disabled={locked}>
                <div className="q-options">
                  {(["page", "component"] as const).map((t) => (
                    <button
                      key={t}
                      aria-pressed={brief.range === t}
                      onClick={() => update({ range: t })}
                    >
                      {t === "page" ? "整页" : "当前部件"}
                    </button>
                  ))}
                </div>
                {brief.range === "component" && (
                  <p>{state.target?.label ?? "请先拾取一个部件"}</p>
                )}
                {(Object.keys(fieldNames) as (keyof typeof fieldNames)[]).map(
                  (k) => (
                    <label key={k}>
                      {fieldNames[k]}
                      {(k === "task" || k === "direction") && (
                        <small>　必填</small>
                      )}
                      <textarea
                        aria-label={fieldNames[k]}
                        rows={k === "direction" ? 3 : 2}
                        maxLength={360}
                        placeholder={
                          k === "task"
                            ? "使用者要完成什么，怎样才算成功？"
                            : k === "direction"
                              ? "说明视觉重点、排版节奏和需要解决的问题"
                              : ""
                        }
                        value={brief[k]}
                        onChange={(e) => update({ [k]: e.target.value })}
                      />
                    </label>
                  ),
                )}
                <div className="q-line">
                  <label>
                    最多修正
                    <select
                      aria-label="最多修正轮数"
                      value={brief.budget}
                      onChange={(e) =>
                        update({ budget: Number(e.target.value) })
                      }
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>
                          {n} 轮
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    变化幅度
                    <select
                      aria-label="迭代幅度"
                      value={brief.amount}
                      onChange={(e) =>
                        update({ amount: Number(e.target.value) })
                      }
                    >
                      <option value={28}>轻微</option>
                      <option value={55}>适中</option>
                      <option value={82}>较大</option>
                    </select>
                  </label>
                  <label>
                    模型
                    <select
                      aria-label="看图评审模型"
                      value={model?.id ?? ""}
                      onChange={(e) => update({ model: e.target.value })}
                    >
                      {vision.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="q-line">
                  <button
                    className="soft"
                    disabled={!valid}
                    onClick={() => void act({ op: "save", brief: settings })}
                  >
                    保存简报
                  </button>
                  <button
                    className="solid"
                    disabled={!valid}
                    onClick={() => void act({ op: "capture", brief: settings })}
                  >
                    <Camera size={15} />
                    采集基线
                  </button>
                </div>
                {!model && <p>请连接可看图的本机 Codex 模型。</p>}
              </fieldset>
            </details>
            {run && (
              <div className="q-brief-line">
                <b>{run.brief.task}</b>
                <button
                  className="text-action"
                  onClick={() => {
                    if (form.current) form.current.open = true;
                  }}
                >
                  编辑简报
                </button>
              </div>
            )}
            <div className="q-progress" role="status">
              {data.busy ? (
                <LoaderCircle className="spin" size={16} />
              ) : (
                <ShieldCheck size={16} />
              )}
              <span>{data.status}</span>
              {data.tokens > 0 && <small>{data.tokens} tokens</small>}
            </div>
            {data.error && <p role="alert">{data.error}</p>}
            {run && row && (
              <>
                <nav className="q-options" aria-label="迭代记录">
                  {items.map((r, i) => (
                    <button
                      key={r.id}
                      data-round={i}
                      aria-pressed={index === i}
                      onClick={() => setRound(i)}
                    >
                      {i === 0 ? "基线" : "第 " + i + " 轮"}
                      {r.rejected ? " · 退回" : ""}
                    </button>
                  ))}
                </nav>
                <Evidence run={run} row={row} index={index} key={row.id} />
                {!data.busy && !data.canReview && !row.critique && (
                  <p className="q-dim">
                    历史画面不会自动送审。请打开设计简报，重新采集当前版本。
                  </p>
                )}
                {row.critique && (
                  <Result
                    key={row.id}
                    run={run}
                    row={row}
                    act={act}
                    busy={locked}
                  />
                )}
                {!data.busy &&
                  data.canReview &&
                  (!run.stop || run.stop === "review") &&
                  index === items.length - 1 &&
                  !changed && (
                    <div className="q-authorization">
                      <label className="q-consent">
                        <input
                          type="checkbox"
                          checked={consent}
                          onChange={(e) => setConsent(e.target.checked)}
                        />
                        已核对遮蔽画面，同意发送给当前 Codex
                        模型。自动迭代还会发送同一路由后续候选画面，最多修正{" "}
                        {run.brief.budget} 轮。
                      </label>
                      <div className="q-line">
                        {!row.critique && (
                          <button
                            className="soft"
                            disabled={!consent || loading}
                            onClick={() =>
                              void act({
                                op: "review",
                                auto: false,
                                consent: true,
                                run: run.id,
                              })
                            }
                          >
                            <Eye size={15} />
                            仅评审
                          </button>
                        )}
                        <button
                          className="solid"
                          disabled={!consent || loading}
                          onClick={() =>
                            void act({
                              op: "review",
                              auto: true,
                              consent: true,
                              run: run.id,
                            })
                          }
                        >
                          <Play size={14} />
                          开始自动迭代
                        </button>
                      </div>
                    </div>
                  )}
                {changed && <p>简报已改变，请重新采集基线。</p>}
                <div className="q-line">
                  <button
                    className="text-action"
                    disabled={locked}
                    onClick={() => void act({ op: "export", run: run.id })}
                  >
                    <FolderOpen size={15} />
                    本地报告
                  </button>
                  <button
                    className="text-action"
                    onClick={() => open("versions")}
                  >
                    版本树
                  </button>
                  <button
                    className="text-action"
                    disabled={locked}
                    onClick={() => open("diff")}
                  >
                    <FileCheck2 size={15} />
                    审查当前差异
                  </button>
                </div>
              </>
            )}
            {!!data.history.length && (
              <details>
                <summary>本页评审历史 · {data.history.length}</summary>
                {data.history.map((h) => (
                  <button
                    disabled={locked}
                    className="q-history"
                    onClick={() => void act({ op: "open", run: h.id })}
                    key={h.id}
                  >
                    <span>{h.task}</span>
                    <small>
                      {new Date(h.created).toLocaleString()} · {h.count} 组画面
                    </small>
                  </button>
                ))}
              </details>
            )}
          </>
        )}
      </div>
      {data?.busy && (
        <footer>
          <small>仅调整隔离候选，不自动写回</small>
          <button className="soft" onClick={() => void act({ op: "stop" })}>
            <Square size={14} />
            停止任务
          </button>
        </footer>
      )}
    </aside>
  );
}
