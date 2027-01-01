import { exclusive } from "../shared/knowledge";
import { StudioPanel } from "./StudioPanel";
import { Ranges, Versions, LayoutDraw } from "./Versions";
import { Comments } from "./Comments";
import { PickArt } from "./StudioArt";
import { Diagnosis, Methods, Parameters } from "./Coach";
import { useState } from "react";
import {
  ArrowUpRight,
  Check,
  ChevronRight,
  FileDiff,
  LibraryBig,
  MousePointerClick,
  LocateFixed,
  Box,
  ToggleRight,
  LayoutGrid,
  TextCursorInput,
  GalleryHorizontal,
  List,
  PanelTop,
  MessageSquare,
  Grid2X2,
  Layers3,
  LockKeyhole,
  PanelRightClose,
  Plus,
  Scan,
  Search,
  SlidersHorizontal,
  Sparkles,
  SquareDashedMousePointer,
  Terminal,
  UnlockKeyhole,
  X,
  Zap,
} from "lucide-react";
import { Field, IconButton, leaf, Rail, useLab, type Tab } from "./ui";
import { Diff, Jobs } from "./Review";

const locks = [
  ["layout", "布局"],
  ["color", "颜色"],
  ["type", "字形"],
  ["radius", "圆角"],
  ["motion", "动效"],
  ["crop", "裁切"],
] as const;
function Selection() {
  const { state, send } = useLab();
  const item = state.target;
  const locked = state.locks.some((lock) => lock.selector === item?.selector);
  if (!item)
    return (
      <section className="pick-start" data-picking={state.picking}>
        <div className="pick-graphic">
          <PickArt />
        </div>
        <h2>{state.picking ? "点击网页中的目标" : "选择设计部件"}</h2>
        <p>
          {state.picking
            ? "移动鼠标查看选区，按 Esc 取消。"
            : "点选页面上的任意按钮、卡片或模块，\n直接在真实界面上对比多套设计方案。"}
        </p>
        <button
          className="pick-empty solid"
          aria-label={state.picking ? "取消拾取网页部件" : "拾取网页部件"}
          aria-pressed={state.picking}
          disabled={state.server !== "ready"}
          onClick={() => send({ type: "pick" })}
        >
          <SquareDashedMousePointer />
          {state.picking ? "取消拾取" : "拾取网页部件"}
          <kbd>{state.picking ? "Esc" : "⌥ A"}</kbd>
        </button>
      </section>
    );
  const style = item.computed;
  return (
    <section className="selection">
      <div className="row">
        <span className="caption">
          <MousePointerClick />
          {state.picking ? "上次选中" : "当前部件"}
        </span>
        <span className="grow" />
        <button
          className="locate-target"
          aria-label="部件布局"
          onClick={() => send({ type: "design", action: { op: "localPart" } })}
        >
          排版
        </button>
        <button
          className="locate-target"
          disabled={
            state.picking || state.recording || state.server !== "ready"
          }
          aria-label="定位当前部件"
          title="滚动并短暂高亮当前部件"
          onClick={() => send({ type: "locateTarget" })}
        >
          <LocateFixed />
          定位
        </button>
        <IconButton
          icon={locked ? UnlockKeyhole : LockKeyhole}
          pressed={locked}
          label={locked ? "解锁部件" : "锁定部件"}
          onClick={() => send({ type: "lock" })}
        />
        <IconButton
          icon={Scan}
          label="重新拾取"
          onClick={() => send({ type: "pick" })}
        />
      </div>
      <div className="target-title">
        <strong>{item.label}</strong>
        <code>{item.tag}</code>
        <span className="grow" />
        <span>
          {Math.round(item.bounds.width)} × {Math.round(item.bounds.height)}
        </span>
      </div>
      <code className="selector" title={item.selector}>
        {item.selector}
      </code>
      {item.meaning && (
        <div className="scan-fact" title={item.meaning.definition?.file}>
          <b>
            {item.meaning.family} · {item.meaning.confidence}置信度
          </b>
          {item.meaning.definition
            ? item.meaning.definition.owner +
              " · " +
              item.meaning.definition.line +
              " 行"
            : "需复核定义"}
          {item.meaning.shared ? " · 可能影响多处" : ""}
        </div>
      )}
      {item.parentGroups.slice(0, 2).map((group) => (
        <button
          className="text-action"
          key={group.selector}
          title={group.selector}
          onClick={() => send({ type: "parent", id: group.selector })}
        >
          <ArrowUpRight />
          选择所在分组 ·{" "}
          {group.groupKind === "segments"
            ? "分段筛选"
            : group.groupKind === "cards"
              ? "卡片列表"
              : group.groupKind === "tools"
                ? "工具栏"
                : "展开组"}
        </button>
      ))}
      <details className="measure">
        <summary>
          <span className="swatch" style={{ backgroundColor: style.color }} />
          {style.font} / {style.weight}
          <span className="grow" />
          计算样式
          <ChevronRight />
        </summary>
        <dl>
          {Object.entries({
            字色: style.color,
            背景: style.background,
            内距: style.padding,
            圆角: style.radius,
            布局: style.display,
            间隙: style.gap,
          }).map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </details>
    </section>
  );
}
function ExploreStart() {
  const { catalog, state, open } = useLab();
  return (
    <button className="browse-start" onClick={() => open("library")}>
      <span className="coach-mark">
        <LibraryBig />
      </span>
      <span>
        <strong>浏览组件库</strong>
        <small>
          {state.references.length
            ? "已选 " + state.references.length + " 个参考组件"
            : catalog.length + " 个组件可供探索"}
        </small>
      </span>
      <ChevronRight />
    </button>
  );
}
function Locks() {
  const { state, send } = useLab();
  return (
    <details className="guard">
      <summary>
        <LockKeyhole />
        锁定项
        <span className="count">
          {state.locks.length + state.properties.length}
        </span>
        <span className="grow" />
        <ChevronRight />
      </summary>
      <div className="chips">
        {locks.map(([key, label]) => (
          <button
            key={key}
            aria-pressed={state.properties.includes(key)}
            onClick={() => send({ type: "property", property: key })}
          >
            {label}
          </button>
        ))}
      </div>
      {state.locks.map((region) => (
        <button
          key={region.selector}
          className="ref-row"
          title={region.selector}
          onClick={() => send({ type: "unlock", id: region.selector })}
        >
          <LockKeyhole />
          <span>{leaf(region.selector)}</span>
          <X />
        </button>
      ))}
      <p className="minor">
        属性锁保护当前选区。部件锁跟随本次抽卡，双动效下分别比对。
      </p>
    </details>
  );
}
function References() {
  const { state, catalog, send, open } = useLab();
  const quick = state.track === "quick";
  const refs = quick ? state.compatible : state.references;
  return (
    <section className="references">
      <div className="row">
        <span className="caption">{quick ? "可直接试用" : "参考组件"}</span>
        <span className="count">{refs.length}</span>
        <span className="grow" />
        <button className="text-action" onClick={() => open("library")}>
          <Plus />
          组件库
        </button>
      </div>
      {refs.map((id) => {
        const item = catalog.find((component) => component.id === id);
        const on = state.references.includes(id);
        return (
          <button
            key={id}
            onClick={() => send({ type: "reference", id })}
            className="ref-row"
            aria-pressed={on}
            title={item?.summary}
          >
            {quick ? <Zap /> : <Layers3 />}
            <span>{item?.name ?? id}</span>
            {quick ? on ? <Check /> : <Plus /> : <X />}
          </button>
        );
      })}
      {!refs.length &&
        (quick ? (
          <p className="minor">
            {state.target
              ? "当前结构没有直接适配的动作，可切换到源码轨。"
              : "拾取后显示可用的即时交互。"}
          </p>
        ) : (
          <button className="add-ref" onClick={() => open("library")}>
            <Grid2X2 />
            选择参考实现
            <span className="grow" />
            <ChevronRight />
          </button>
        ))}
    </section>
  );
}
export function Design({ visible }: { visible: boolean }) {
  const { state, send, lookup } = useLab();
  const [tune, setTune] = useState(false);
  const [migration, setMigration] = useState("");
  const [refinement, setRefinement] = useState("");
  const intent = tune ? refinement : migration;
  const setIntent = tune ? setRefinement : setMigration;
  const [actions, setActions] = useState<HTMLDivElement | null>(null);
  const [count, setCount] = useState(3);
  const [model, setModel] = useState("");
  const [effort, setEffort] = useState("");
  const models = state.connection.models;
  const current =
    models.find((row) => row.id === model) ?? models.find((row) => row.default);
  const quick = state.track === "quick";
  function chooseMode(index: number) {
    if (Object.keys(state.adjustments).length) return;
    const next = index === 2 ? "quick" : "source";
    if (index === 1 && !tune) {
      setCount(1);
    }
    setTune(index === 1);
    if (state.track !== next) send({ type: "track", track: next });
  }
  const maximum = quick
    ? Math.min(3, state.references.length || state.compatible.length)
    : 3;
  const actualCount = Math.min(count, maximum);
  const project = state.projects.find((item) => item.id === state.active);
  const reason = state.unavailable
    ? state.unavailable
    : Object.keys(state.adjustments).length
      ? "请先保存或重置手调参数"
      : state.server !== "ready"
        ? "等待项目预览"
        : !state.target
          ? "先拾取部件"
          : state.locks.some((lock) => lock.selector === state.target?.selector)
            ? "当前部件已锁定"
            : state.task?.status === "running"
              ? "正在生成"
              : quick
                ? state.compatible.length
                  ? ""
                  : "请更换部件"
                : !project?.clean && !state.appliedCount
                  ? "源码抽卡需要干净的工作树"
                  : tune && !intent.trim()
                    ? "输入微调要求"
                    : !tune && !state.references.length
                      ? "选择参考组件"
                      : state.connection.phase !== "online"
                        ? "请连接 Codex"
                        : "";
  return (
    <div className="tab-body" hidden={!visible}>
      <Ranges />
      {state.unavailable && (
        <p className="target-missing">{state.unavailable}</p>
      )}
      {state.scope ? (
        <div className="layout-container">
          <LayoutDraw key={state.scope.kind} />
          <Locks />
        </div>
      ) : (
        <>
          <div className="scroll-pane">
            {!state.target && !state.diagnosis && <Selection />}
            <Diagnosis
              onPick={() => {
                setTune(false);
                setMigration("");
              }}
            />
            {!state.target && (
              <>
                {state.diagnosis && <Selection />}
                <ExploreStart />
              </>
            )}
            {state.target && (
              <>
                <Selection />
                <button className="basis-link" onClick={() => lookup("assess")}>
                  <LibraryBig size={15} />
                  选用依据 <span>适配建议与验证要点</span>
                  <ChevronRight size={14} />
                </button>
                <section className="track">
                  <Rail
                    label="设计方式"
                    active={quick ? 2 : tune ? 1 : 0}
                    onSelect={chooseMode}
                    items={[
                      {
                        name: "源码抽卡",
                        title: "Codex 在独立工作树中改写组件",
                      },
                      { name: "样式微调", title: "按自然语言要求修改局部样式" },
                      {
                        name: "快速预览",
                        title: "仅在当前页面试用，不改项目文件",
                      },
                    ]}
                  />
                  {!!state.steps.length && !quick && (
                    <p className="minor" title={state.steps.join(" → ")}>
                      接续当前版 · {state.steps.length} 步 ·{" "}
                      {state.steps.at(-1)}
                    </p>
                  )}
                </section>
                {!quick && (
                  <div className="folds">
                    <Parameters
                      actions={actions}
                      key={state.current + state.target.selector}
                    />
                    <Methods key={state.target.selector} />
                  </div>
                )}
                {(quick || !tune) && <References />}
                {!quick && (
                  <section className="instructions">
                    <Field name="设计意图">
                      <textarea
                        rows={2}
                        value={intent}
                        maxLength={600}
                        onChange={(e) => setIntent(e.target.value)}
                        placeholder={
                          tune
                            ? "例如：字号改成 18px，保留其他样式"
                            : "描述要改变的交互与需要保留的行为…"
                        }
                      />
                    </Field>
                    <div className="model-fields">
                      <Field name="Codex 模型">
                        <select
                          aria-label="Codex 模型"
                          value={model}
                          onChange={(e) => {
                            setModel(e.target.value);
                            setEffort("");
                          }}
                        >
                          <option value="">本机默认</option>
                          {models.map((row) => (
                            <option key={row.id} value={row.id}>
                              {row.name}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Field name="推理强度">
                        <select
                          aria-label="推理强度"
                          value={effort}
                          onChange={(e) => setEffort(e.target.value)}
                        >
                          <option value="">默认</option>
                          {current?.levels
                            .filter((level) => level !== "persistent")
                            .map((level) => (
                              <option key={level}>{level}</option>
                            ))}
                        </select>
                      </Field>
                    </div>
                  </section>
                )}
                <Locks />
              </>
            )}
          </div>
          <div className="parameter-actions" ref={setActions} />
          {state.target && !Object.keys(state.adjustments).length && (
            <div className="draw-footer">
              <div className="row">
                <Rail
                  className="quantity"
                  label="候选数量"
                  active={actualCount - 1}
                  onSelect={(index) => setCount(index + 1)}
                  items={[1, 2, 3].map((n) => ({
                    name: n + " 版",
                    short: String(n),
                    disabled: n > maximum,
                  }))}
                />
                <button
                  className="solid grow"
                  disabled={!!reason}
                  title={reason}
                  onClick={() =>
                    send({
                      type: "generate",
                      tune: !quick && tune,
                      count: actualCount,
                      model,
                      effort,
                      intent,
                    })
                  }
                >
                  {quick ? <Zap /> : <Sparkles />}
                  {quick
                    ? "预览 " + actualCount + " 版"
                    : (tune ? "微调 " : "生成 ") + count + " 版"}
                </button>
              </div>
              <p className="minor">
                {reason ||
                  (quick
                    ? "可使用左右键翻版"
                    : tune
                      ? "按当前版调整局部样式，保留原有交互"
                      : "仅读取选区源码与参考，先审查差异再写回")}
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
const glyphs = {
  tabs: PanelTop,
  button: MousePointerClick,
  card: LayoutGrid,
  toggle: ToggleRight,
  textarea: TextCursorInput,
  input: TextCursorInput,
  gallery: GalleryHorizontal,
  "data-list": List,
  tooltip: MessageSquare,
  dialog: PanelTop,
  slider: SlidersHorizontal,
};
function ComponentIcon({ id }: { id: string }) {
  const category = id.split("/")[0] as keyof typeof glyphs;
  const Icon = glyphs[category] ?? Box;
  return (
    <span className="component-symbol" data-kind={category}>
      <Icon />
    </span>
  );
}
function Library() {
  const { state, catalog, knowledge, open, send, lookup } = useLab();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [limit, setLimit] = useState(24);
  const categories = [...new Set(catalog.map((row) => row.category))];
  const options = catalog.filter(
    (row) =>
      (!category || category === row.category) &&
      [row.id, row.en, row.name, row.category, row.summary]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const target = state.target;
  const family =
    target &&
    (exclusive(target)
      ? /^tabs\//
      : target.tag === "button"
        ? /^(button|buttons|tooltip)\//
        : target.tag === "a"
          ? /^(link|navigation|nav|menu)\//
          : /^h[1-6]$|^p$/.test(target.tag)
            ? /^(signature-micro\/.*(?:text|heading|focus)|hero\/)/
            : target.tag === "input"
              ? /^(input|form|search)\//
              : undefined);
  const memories = (id: string) =>
    state.studio.feedback.filter((f) => f.refs.includes(id));
  const restricted = (id: string) => target && state.restrictions?.[id];
  const rank = (id: string) =>
    restricted(id) ||
    (target &&
      !exclusive(target) &&
      /^tabs\/(rb-rubber-segment|sliding-segmented|chromatic-segmented-capsule)$/.test(
        id,
      ))
      ? -2
      : Math.max(
          -1,
          Math.min(
            1,
            memories(id)
              .filter((f) => f.enabled)
              .reduce((score, f) => score + (f.kind === "采纳" ? 1 : -1), 0),
          ),
        ) +
        Number(state.compatible.includes(id)) * 2 +
        Number(!!family?.test(id)) * 3;
  const sorted = options.sort((a, b) => rank(b.id) - rank(a.id));
  return (
    <div className="tab-body">
      <div className="search-tools">
        <div className="row">
          <strong>{catalog.length} 个组件</strong>
          <span className="grow" />
          <small>{knowledge} 条设计规则</small>
        </div>
        <label className="search">
          <Search />
          <input
            aria-label="搜索组件"
            placeholder="名称、交互或 ID"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(24);
            }}
          />
          {query && (
            <IconButton
              label="清空检索"
              icon={X}
              onClick={() => {
                setQuery("");
                setLimit(24);
              }}
            />
          )}
        </label>
        <div className="row">
          <select
            aria-label="组件分类"
            className="grow"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setLimit(24);
            }}
          >
            <option value="">所有品类</option>
            {categories.map((label) => (
              <option key={label}>{label}</option>
            ))}
          </select>
          <span className="minor">{sorted.length} 项</span>
        </div>
      </div>
      <div
        className="scroll-pane results"
        key={category + "|" + query}
        onScroll={({ currentTarget: node }) => {
          if (
            limit < sorted.length &&
            node.scrollTop + node.clientHeight >= node.scrollHeight - 280
          )
            setLimit(limit + 24);
        }}
      >
        {sorted.slice(0, limit).map((row) => (
          <div className="library-entry" key={row.id}>
            <button
              className="component-row"
              data-reference={row.id}
              disabled={
                !!restricted(row.id) && !state.references.includes(row.id)
              }
              aria-pressed={state.references.includes(row.id)}
              onClick={() => send({ type: "reference", id: row.id })}
            >
              <span className="row">
                <ComponentIcon id={row.id} />
                <strong>{row.name}</strong>
                <span className="grow" />
                {state.references.includes(row.id) ? <Check /> : <Plus />}
              </span>
              <span>{row.summary}</span>
              {memories(row.id).length > 0 && (
                <small
                  className="studio-reason"
                  title={memories(row.id)
                    .map((v) => v.kind + " · " + v.reason)
                    .join("\n")}
                >
                  项目经验 · {memories(row.id).length} 条　
                  {memories(row.id).at(-1)?.kind}
                </small>
              )}
              <small>
                {rank(row.id) > 0 ? "推荐 · " : ""}
                {restricted(row.id) ||
                  (state.compatible.includes(row.id)
                    ? "可快速预览"
                    : "源码迁移")}
                <span className="license">{row.license}</span>
              </small>
            </button>
            <button
              className="lineage"
              onClick={() => lookup(row.id)}
              aria-label={"来源与权限 " + row.id}
            >
              来源与权限
            </button>
            {row.demo && (
              <button
                className="text-action demo-action"
                data-demo={row.id}
                disabled={
                  state.server !== "ready" ||
                  state.task?.status === "running" ||
                  state.picking
                }
                onClick={() =>
                  send(
                    state.demo === row.id
                      ? { type: "endDemo" }
                      : { type: "demo", id: row.id },
                  )
                }
              >
                {state.demo === row.id ? "返回项目" : "试用"}
                <ArrowUpRight />
              </button>
            )}
          </div>
        ))}
        {sorted.length > limit && (
          <button
            className="more-components"
            onClick={() => setLimit(limit + 24)}
          >
            显示更多 · {limit} / {sorted.length}
          </button>
        )}
        {!sorted.length && (
          <div className="quiet empty-catalog">
            <Search />
            <strong>没有匹配的组件</strong>
            <button
              onClick={() => {
                setLimit(24);
                setQuery("");
                setCategory("");
              }}
            >
              清除筛选
            </button>
          </div>
        )}
      </div>
      <div className="draw-footer">
        <button
          className="solid"
          onClick={() => {
            if (state.demo) send({ type: "endDemo" });
            open("design");
          }}
        >
          返回抽卡 · 已选 {state.references.length} / 3<ChevronRight />
        </button>
      </div>
    </div>
  );
}
const panels: [Tab, string, typeof SlidersHorizontal][] = [
  ["design", "抽卡", SlidersHorizontal],
  ["library", "组件", Grid2X2],
  ["diff", "Diff", FileDiff],
  ["jobs", "任务", Terminal],
];
export function Inspector({
  collapse,
  visible,
}: {
  collapse: () => void;
  visible: boolean;
}) {
  const { tab, open, state } = useLab();
  if (visible && state.board) return <Comments />;
  if (visible && tab === "studio") return <StudioPanel />;
  if (visible && tab === "versions") return <Versions />;
  return (
    <aside className="inspector" hidden={!visible}>
      <nav aria-label="工作面板" className="panel-tabs">
        <Rail
          label="工作面板切换"
          className="tab-rail"
          items={panels.map(([, name, icon]) => ({ name, icon }))}
          active={panels.findIndex(([key]) => tab === key)}
          onSelect={(index) => open(panels[index]![0])}
        />
        <IconButton
          label="收起工作面板"
          icon={PanelRightClose}
          onClick={collapse}
        />
      </nav>
      <Design visible={tab === "design"} />
      {tab === "library" && <Library />}
      {tab === "diff" && <Diff />}
      {tab === "jobs" && <Jobs />}
    </aside>
  );
}
