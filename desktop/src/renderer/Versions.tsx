import { useState } from "react";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  GitFork,
  Layers3,
  MousePointer2,
  LocateFixed,
  Scan,
  Star,
  Search,
  CornerDownRight,
  Undo2,
  Combine,
  SlidersHorizontal,
} from "lucide-react";
import { useLab, IconButton, Rail } from "./ui";
import { band, type DesignAction, type Version } from "../shared/designs";
import "./versions.css";

const scopeName = {
  page: "整页",
  region: "框选区域",
  component: "部件",
  mix: "跨版组合",
};
const engineName: Record<string, string> = {
  codex: "Codex",
  local: "本地",
  theme: "主题规范",
  study: "参考创作",
  manual: "手调",
  feedback: "走查",
  quick: "快速",
  mix: "合入",
  legacy: "留用",
};
function partName(p: Version["parts"][number]) {
  if (p.role) return p.role;
  if (p.kind === "interaction") return "交互部件";
  const layout = p.name.split(" · ");
  return layout.length > 1 && layout[0]!.length <= 6 ? layout[0] : "部件";
}
function useVersions() {
  const { state, send, open } = useLab();
  const selected = state.cards.find((c) => c.id === state.current);
  const active = state.versions.find((n) => n.id === selected?.versionId);
  const get = (id: string) => state.versions.find((n) => n.id === id);
  const label = (id: string) =>
    "V" + (state.versions.findIndex((n) => n.id === id) + 1);
  function act(action: DesignAction) {
    if (
      ["restore", "root", "mix", "previous", "alignVersion"].includes(action.op)
    )
      open("design");
    send({ type: "design", action });
  }
  return { state, act, open, get, active, label, selected };
}
export function Ranges() {
  const { state, act, selected } = useVersions();
  const disabled =
    state.server !== "ready" ||
    state.task?.status === "running" ||
    state.picking ||
    selected?.track === "quick" ||
    state.compare ||
    !!Object.keys(state.adjustments).length;
  return (
    <div className="ranges" aria-label="设计范围">
      <button
        aria-pressed={
          (!state.scope || state.scope.kind === "component") && !state.framing
        }
        onClick={() => act({ op: "component" })}
      >
        <MousePointer2 />
        部件
      </button>
      <button
        aria-pressed={state.framing || state.scope?.kind === "region"}
        disabled={disabled}
        onClick={() => act({ op: state.framing ? "cancelFrame" : "frame" })}
      >
        <Scan />
        {state.framing ? "取消框选" : "框选区域"}
      </button>
      <button
        aria-pressed={state.scope?.kind === "page"}
        disabled={disabled}
        onClick={() => act({ op: "page" })}
      >
        <Layers3 />
        整页
      </button>
    </div>
  );
}
export function LayoutDraw() {
  const { state, active, label, act, open } = useVersions();
  const scope = state.scope!;
  const [amount, adjust] = useState(50);
  const [engine, pick] = useState<"local" | "codex">("local");
  const [count, setCount] = useState(3);
  const [intent, describe] = useState("");
  const [briefInfo, setBriefInfo] = useState("");
  const insertBrief = async () => {
    try {
      const { brief } = await window.workbench.quality({ op: "status" });
      if (!brief.task) {
        setBriefInfo("本页还没有简报，请先打开设计简报保存。");
        return;
      }
      const text = [
        brief.task,
        brief.audience,
        brief.anchor,
        brief.direction,
        brief.preserve,
        brief.interaction,
      ]
        .filter(Boolean)
        .join("\n");
      describe(text.slice(0, 600));
      setBriefInfo(
        text.length > 600
          ? "已带入前 600 字，可继续编辑。"
          : "已带入本页简报，可继续编辑。",
      );
    } catch {
      setBriefInfo("读取失败，请检查当前页面。");
    }
  };
  const [model, setModel] = useState("");
  const running = state.task?.status === "running";
  const selected = scope.zones.filter((z) =>
    scope.enabled.includes(z.selector),
  );
  const major = selected.find((z) => z.split);
  const current = state.connection.models.find((m) =>
    model ? m.id === model : m.default,
  );
  const blocked = running
    ? "正在创建工作树"
    : amount === 0
      ? ""
      : selected.length < (scope.kind === "page" ? 2 : 1)
        ? "请选择足够的可编辑区域"
        : amount >= 67 && state.properties.includes("layout")
          ? "请降低幅度或解锁布局"
          : engine === "codex" && state.connection.phase !== "online"
            ? "请先连接 Codex"
            : "";
  return (
    <>
      <section className="layout-form">
        <div className="row">
          <strong>{scopeName[scope.kind]}抽卡</strong>
          <button
            className="text-action"
            disabled={running}
            onClick={() => open("quality")}
          >
            设计简报与评审
          </button>
          <span className="grow" />
          <button className="text-action" onClick={() => open("versions")}>
            <GitFork />
            版本树
          </button>
        </div>
        <p className="minor">
          当前底版 · {active ? label(active.id) + " " + active.name : "原版"}　
          {selected.length} 个区域
        </p>
        <Rail
          label="方案来源"
          items={[{ name: "本地组合" }, { name: "Codex 创作" }]}
          active={engine === "local" ? 0 : 1}
          onSelect={(i) => pick(i ? "codex" : "local")}
        />
        <div className="intensity">
          <div className="row">
            <label htmlFor="intensity">变化幅度</label>
            <span className="grow" />
            <output>
              {amount} · {band(amount)}
            </output>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            id="intensity"
            value={amount}
            onChange={(e) => adjust(e.target.valueAsNumber)}
          />
          <div className="marks">
            {[0, 20, 50, 85].map((n, i) => (
              <button key={n} onClick={() => adjust(n)}>
                {["起点", "微调", "变化", "重组"][i]}
              </button>
            ))}
          </div>
          <p className="minor">
            {!amount
              ? "返回" +
                (active?.parent ? label(active.parent) : "原版") +
                "，不新建候选，不调用模型。"
              : amount <= 33
                ? "轻调色调、边线、圆角或字号，不改布局。"
                : amount <= 66
                  ? "调整配色和间距，保留当前排版结构。"
                  : major
                    ? "允许「" + major.kind + "」分栏或纵排，保留原有交互。"
                    : "未选可分栏容器，仅改变外观和密度。"}
          </p>
        </div>
        {engine === "codex" && (
          <>
            <button
              className="text-action"
              disabled={running}
              onClick={() => void insertBrief()}
            >
              带入已存简报
            </button>
            {briefInfo && <small>{briefInfo}</small>}
            <textarea
              aria-label="布局意图"
              placeholder="希望改变哪些区域？可留空"
              rows={2}
              maxLength={600}
              value={intent}
              onChange={(e) => describe(e.target.value)}
            />
            <select
              aria-label="布局模型"
              value={model}
              onChange={(e) => setModel(e.target.value)}
            >
              <option value="">本机默认模型</option>
              {state.connection.models.map((m) => (
                <option value={m.id} key={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </>
        )}
        <strong className="caption">参与本轮的区域</strong>
        <div className="zones">
          {scope.zones.map((z) => (
            <div className="row zone" key={z.selector}>
              <label className="grow" title={z.selector}>
                <input
                  type="checkbox"
                  data-zone={z.selector}
                  checked={scope.enabled.includes(z.selector)}
                  onChange={() => act({ op: "toggle", selector: z.selector })}
                />
                <span>{z.kind}</span>
                <code className="truncate">{z.selector}</code>
                {z.split && <small>可重排</small>}
              </label>
              <IconButton
                disabled={running}
                icon={LocateFixed}
                label={"定位区域 " + z.selector}
                onClick={() => act({ op: "locate", selector: z.selector })}
              />
            </div>
          ))}
        </div>
        <p className="minor">
          仅调整能定位到源码的部件。父级排版可能影响子元素，需保持原样时请锁定部件。
        </p>
      </section>
      <div className="layout-actions draw-footer">
        <div className="row">
          {!!amount && (
            <Rail
              className="quantity"
              label="排版候选数量"
              items={[1, 2, 3].map((n) => ({
                name: n + " 版",
                short: String(n),
              }))}
              active={count - 1}
              onSelect={(i) => setCount(i + 1)}
            />
          )}
          <button
            className="solid grow"
            disabled={!!blocked}
            onClick={() =>
              act({
                op: "draw",
                amount,
                engine,
                count,
                intent,
                model,
                effort: current?.levels.includes("low") ? "low" : "",
              })
            }
          >
            {amount ? <Layers3 /> : <Undo2 />}
            {amount ? "生成布局 " + count + " 版" : "回到起点"}
          </button>
        </div>
        <p className="minor">
          {blocked ||
            (!amount
              ? "不创建新版本"
              : engine === "local"
                ? "本地排版 · 写回前可比较和审查"
                : "Codex · 仅发送布局特征、意图与规则")}
        </p>
      </div>
    </>
  );
}
function Branch({
  node,
  indent,
  onView,
  focus,
}: {
  node: Version;
  indent: number;
  onView: () => void;
  focus: boolean;
}) {
  const { active, label, act } = useVersions();
  return (
    <div className="branch" style={{ marginLeft: Math.min(4, indent) * 11 }}>
      <button
        aria-pressed={focus}
        data-version={node.id}
        onClick={onView}
        title={node.name}
      >
        {indent > 0 && <CornerDownRight />}
        {node.thumbnail ? <img alt="" src={node.thumbnail} /> : <Layers3 />}
        <span className="truncate">
          <strong className="truncate">
            {label(node.id)}　{node.name}
          </strong>
          <small>
            {scopeName[node.scope]} · {engineName[node.engine]}
            {node.amount != null ? " " + node.amount : ""}
          </small>
        </span>
        {active?.id === node.id && <Check />}
      </button>
      <IconButton
        icon={Star}
        label={"收藏 " + label(node.id)}
        pressed={node.star}
        onClick={() => act({ op: "star", id: node.id })}
      />
    </div>
  );
}
export function Versions() {
  const { lookup } = useLab();
  const { state, act, label, active, open, get } = useVersions();
  const [show, choose] = useState(active?.id ?? state.versions.at(-1)?.id);
  const [stars, onlyStars] = useState(false);
  const [name, rename] = useState("");
  const [sources, change] = useState<Record<string, string>>({});
  const [query, search] = useState("");
  const chosen = show ? get(show) : undefined;
  const ordered: { node: Version; depth: number }[] = [];
  const visited = new Set<string>();
  function walk(parent: string | null, depth: number) {
    for (const node of state.versions) {
      if (visited.has(node.id) || node.parent !== parent) continue;
      visited.add(node.id);
      if (
        (!stars || node.star) &&
        [node.name, label(node.id), node.summary]
          .join(" ")
          .toLowerCase()
          .includes(query.trim().toLowerCase())
      )
        ordered.push({ node, depth });
      walk(node.id, depth + 1);
    }
  }
  walk(null, 0);
  const picks = Object.entries(sources).map(([selector, id]) => ({
    id,
    selector,
  }));
  const busy = state.task?.status === "running";
  const quick = !!state.cards.find(
    (card) => card.track === "quick" && card.id === state.current,
  );
  const base = active
    ? label(active.id) + " " + active.name
    : state.appliedVersion
      ? "已写回 · " + label(state.appliedVersion)
      : "原版";
  return (
    <aside className="inspector version-panel">
      <div className="row tree-top">
        <IconButton
          icon={ArrowLeft}
          label="返回设计"
          onClick={() => open("design")}
        />
        <strong>设计版本树</strong>
        <span className="grow" />
        {active && (
          <button
            className="text-action"
            disabled={busy}
            onClick={() => act({ op: "previous" })}
          >
            <Undo2 />
            返回{active.parent ? label(active.parent) : "原版"}
          </button>
        )}
        <small>{state.versions.length} 版</small>
      </div>
      <div className="tree-contents">
        <div className="tree-search row">
          <label className="search grow">
            <Search />
            <input
              aria-label="搜索版本"
              value={query}
              placeholder="名称、编号或说明"
              onChange={(e) => search(e.target.value)}
            />
          </label>
          <IconButton
            label="只看收藏"
            icon={Star}
            pressed={stars}
            onClick={() => onlyStars(!stars)}
          />
        </div>
        <div className="scroll-pane version-list">
          <button
            className="nav-row"
            onClick={() => act({ op: "root" })}
            disabled={busy}
          >
            <GitFork />
            原版
            <span className="grow" />
            从原版开始
          </button>
          {ordered.map(({ node, depth }) => (
            <Branch
              node={node}
              indent={depth}
              key={node.id}
              focus={chosen?.id === node.id}
              onView={() => {
                choose(node.id);
                rename("");
              }}
            />
          ))}
          {!ordered.length && (
            <p className="quiet">
              {state.versions.length
                ? "未找到匹配版本。"
                : "通过预检的源码候选会自动存入这里。选择任一版本即可分支或搭配部件。"}
            </p>
          )}
        </div>
        {chosen && (
          <div className="version-detail scroll-pane" key={chosen.id}>
            <div className="row branch-path">
              {chosen.parent ? (
                <button
                  className="text-action"
                  onClick={() => {
                    choose(chosen.parent!);
                    rename("");
                  }}
                >
                  {label(chosen.parent)}
                </button>
              ) : (
                <small>原版</small>
              )}
              <ChevronRight />
              <b>{label(chosen.id)}</b>
              {chosen.hasDecision && (
                <button
                  className="text-action"
                  onClick={() => lookup("decision/" + chosen.id)}
                >
                  决策记录
                </button>
              )}
              <span className="grow" />
              <button
                className="text-action"
                disabled={busy || !chosen.available}
                onClick={() => act({ op: "restore", id: chosen.id })}
              >
                打开此版 <ArrowLeft style={{ transform: "rotate(180deg)" }} />
              </button>
            </div>
            <div className="row">
              <input
                className="grow"
                aria-label="版本名称"
                maxLength={54}
                placeholder={chosen.name}
                value={name}
                onChange={(e) => rename(e.target.value)}
              />
              <button
                disabled={!name.trim()}
                onClick={() => {
                  act({ op: "rename", id: chosen.id, name });
                  rename("");
                }}
              >
                改名
              </button>
            </div>
            <p>{chosen.summary}</p>
            <small>
              {new Date(chosen.created).toLocaleString("zh-CN")} ·{" "}
              {chosen.files.length} 个文件
            </small>
            {!!chosen.intent && <p className="minor">意图 · {chosen.intent}</p>}
            {!!chosen.protected.length && (
              <p className="minor">锁定 · {chosen.protected.join("、")}</p>
            )}
            {!chosen.available ? (
              chosen.id === state.appliedVersion ? (
                <p className="minor">这版已写回。点击当前项目页继续设计。</p>
              ) : (
                <>
                  <p className="minor">
                    基线已变。检查旧改动并在当前项目基础上创建独立候选，冲突时保留原文件。
                  </p>
                  <button
                    className="soft"
                    disabled={busy}
                    onClick={() => act({ op: "alignVersion", id: chosen.id })}
                  >
                    对齐到当前基线
                  </button>
                </>
              )
            ) : !chosen.portable ? (
              <p className="minor">此版仅支持整版恢复。</p>
            ) : (
              <>
                <strong className="row part-title">
                  <SlidersHorizontal />
                  从这版选部件
                </strong>
                {chosen.parts.map((part) => (
                  <div key={part.selector} className="row part-line">
                    <button
                      className="part grow"
                      title={part.name + " · " + part.selector}
                      data-part={part.selector}
                      aria-pressed={sources[part.selector] === chosen.id}
                      onClick={() =>
                        change((old) => {
                          const updated = { ...old };
                          if (updated[part.selector] === chosen.id)
                            delete updated[part.selector];
                          else updated[part.selector] = chosen.id;
                          return updated;
                        })
                      }
                    >
                      <span className="part-label">{partName(part)}</span>
                      <code className="truncate">{part.selector}</code>
                      <small>
                        {part.kind === "interaction" ? "含交互" : "样式"} ·{" "}
                        {label(part.from)}
                      </small>
                      {sources[part.selector] === chosen.id ? (
                        <Check />
                      ) : (
                        <Combine />
                      )}
                    </button>
                    <IconButton
                      icon={LocateFixed}
                      label={"在底版定位 " + part.selector}
                      disabled={busy}
                      onClick={() =>
                        act({ op: "locate", selector: part.selector })
                      }
                    />
                  </div>
                ))}
              </>
            )}
          </div>
        )}
        <div className="draw-footer">
          <small className="truncate">底版 · {base}</small>
          {picks.length > 0 && (
            <div className="mix-cart">
              {picks.map((p) => (
                <button
                  key={p.selector}
                  title="移除部件"
                  onClick={() =>
                    change((old) => {
                      const next = { ...old };
                      delete next[p.selector];
                      return next;
                    })
                  }
                >
                  <b>{label(p.id)}</b>{" "}
                  <span className="truncate">{p.selector}</span> ×
                </button>
              ))}
            </div>
          )}
          <button
            className="solid"
            disabled={busy || quick || !picks.length || picks.length > 16}
            onClick={() => act({ op: "mix", sources: picks })}
          >
            <Combine />
            组合 {picks.length} 个部件
          </button>
          <p className="minor">
            {quick
              ? "先打开源码版或原版作为底版。"
              : picks.length > 16
                ? "一次最多组合 16 个部件。"
                : "切换版本可继续挑选。同一部件以后选的为准，未选部分沿用底版。"}
          </p>
        </div>
      </div>
    </aside>
  );
}
