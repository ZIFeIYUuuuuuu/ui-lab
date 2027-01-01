import { SwatchBook } from "lucide-react";
import { ReviewTools } from "./Comments";
import markUrl from "../../../workbench/mark.png";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  GitFork,
  MessageCircle,
  Pause,
  Maximize2,
  Globe2,
  Layers,
  MonitorDot,
  ArrowLeft,
  Minimize2,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Circle,
  Columns2,
  Contrast,
  FileDiff,
  LoaderCircle,
  Monitor,
  Moon,
  MousePointer2,
  PanelLeft,
  PanelRight,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Square,
  Sun,
  Video,
  X,
  ZoomIn,
} from "lucide-react";
import { useLab, IconButton, badge, elapsed } from "./ui";

export function Toolbar({
  home,
  left,
  right,
  toggleLeft,
  toggleRight,
}: {
  home: boolean;
  left: boolean;
  right: boolean;
  toggleLeft: () => void;
  toggleRight: () => void;
}) {
  const { state, send, setExplorer, open, tab, openPalette } = useLab();
  const project = state.projects.find((row) => row.id === state.active);
  const [address, setAddress] = useState("");
  useEffect(
    () => setAddress(project?.route ?? ""),
    [project?.route, project?.id],
  );
  return (
    <header className="toolbar">
      <div className="identity">
        <span className="lights-space" />
        <span className="wordmark">
          <img alt="" src={markUrl} />
          UI Lab
        </span>
        <IconButton
          icon={PanelLeft}
          label={left ? "收起项目栏" : "展开项目栏"}
          onClick={toggleLeft}
        />
      </div>
      {home && (
        <>
          <span className="grow" />
          <button
            className="cmd-trigger"
            aria-label="打开命令面板"
            title="打开命令面板 (⌘K)"
            onClick={openPalette}
          >
            <Search />
            <span className="cmd-label">命令面板</span>
            <kbd>⌘ K</kbd>
          </button>
          {project && (
            <button className="return-home" onClick={() => setExplorer(null)}>
              <ArrowLeft />
              返回 {project.name}
            </button>
          )}
          <button
            className="open-shortcut"
            onClick={() => send({ type: "directory" })}
          >
            <kbd>⌘ O</kbd>打开项目
          </button>
        </>
      )}
      {project && !home && (
        <>
          <span className="project-label truncate" title={project.name}>
            {project.name}
          </span>
          {state.pages.length > 1 && (
            <>
              <IconButton
                label="上一页"
                icon={ChevronLeft}
                onClick={() => send({ type: "goBack" })}
              />
              <IconButton
                label="下一页"
                icon={ChevronRight}
                onClick={() => send({ type: "goForward" })}
              />
            </>
          )}
          <form
            className="location"
            onSubmit={(event) => {
              event.preventDefault();
              send({ type: "mount", id: project.id, route: address });
            }}
          >
            <Globe2 />
            <span className="minor">
              {state.url ? new URL(state.url).host : "本地"}
            </span>
            <input
              aria-label="宿主路由"
              value={address}
              onChange={(event) => setAddress(event.target.value)}
            />
          </form>
          <IconButton
            icon={RefreshCw}
            label="重新挂载"
            disabled={state.server === "starting"}
            onClick={() => send({ type: "reload" })}
          />
          <button
            className="cmd-trigger"
            aria-label="打开命令面板"
            title="打开命令面板 (⌘K)"
            onClick={openPalette}
          >
            <Search />
            <span className="cmd-label">命令</span>
            <kbd>⌘ K</kbd>
          </button>
          <span className="grow" />
          {!state.board && (
            <IconButton
              icon={SwatchBook}
              label="打开设计台"
              pressed={tab === "studio"}
              onClick={() => open("studio")}
            />
          )}
          {state.demo && (
            <button onClick={() => send({ type: "endDemo" })}>
              演示中 · 返回项目
            </button>
          )}
          {!state.board && !state.demo && (
            <IconButton
              label="定格并评论 ⌥ P"
              icon={Pause}
              disabled={
                state.server !== "ready" ||
                state.compare ||
                state.picking ||
                state.recording ||
                state.task?.status === "running"
              }
              onClick={() =>
                send({ type: "notes", action: { op: "snapshot" } })
              }
            />
          )}
          <button
            className={
              "comment-switch " +
              (state.board || state.pendingNotes ? "comment-on" : "")
            }
            aria-label={state.board ? "结束走查" : "评论"}
            aria-pressed={!!state.board}
            disabled={
              state.server !== "ready" ||
              !!state.demo ||
              state.compare ||
              state.picking ||
              state.recording ||
              state.task?.status === "running" ||
              !!Object.keys(state.adjustments).length
            }
            onClick={() =>
              send({
                type: "notes",
                action: { op: state.board ? "leave" : "enter" },
              })
            }
          >
            <MessageCircle />
            {state.board
              ? "结束走查"
              : state.pendingNotes
                ? "待复查 " + state.pendingNotes
                : "评论" +
                  (state.feedbackCount ? " " + state.feedbackCount : "")}
          </button>
          <button
            className="picker"
            aria-label={state.picking ? "取消拾取" : "拾取"}
            aria-pressed={state.picking}
            disabled={state.server !== "ready"}
            onClick={() => send({ type: "pick" })}
          >
            <MousePointer2 />
            {state.picking ? "取消拾取" : "拾取"}
            <kbd>⌥ A</kbd>
          </button>
          <span className="rule" />
          <label className="viewport">
            <Monitor />
            <select
              aria-label="预览视口"
              value={state.viewport}
              onChange={(event) =>
                send({
                  type: "viewport",
                  width: Number(event.target.value) as 0 | 1280 | 1440 | 1920,
                })
              }
            >
              <option value="0">自适应</option>
              {[1280, 1440, 1920].map((width) => (
                <option key={width} value={width}>
                  {width} px
                </option>
              ))}
            </select>
          </label>
          <IconButton
            icon={Columns2}
            label={state.compare ? "退出并排" : "并排比较"}
            pressed={state.compare}
            disabled={state.server !== "ready"}
            onClick={() => send({ type: "compare" })}
          />
          <IconButton
            icon={Camera}
            label="保存无损截图"
            disabled={state.server !== "ready"}
            onClick={() => send({ type: "screenshot" })}
          />
          <IconButton
            icon={state.recording ? Square : Video}
            label={state.recording ? "停止录屏" : "录制预览"}
            pressed={state.recording}
            className={state.recording ? "recording" : ""}
            disabled={state.server !== "ready"}
            onClick={() => send({ type: "record" })}
          />
          <span className="rule" />
          <IconButton
            icon={PanelRight}
            label={right ? "收起右栏" : "展开右栏"}
            onClick={toggleRight}
          />
        </>
      )}
    </header>
  );
}
function Deck({ scale }: { scale: number }) {
  const previousWidth = useRef<1280 | 1440 | 1920>(1440);
  const { state, send, open } = useLab();
  const metric = state.metrics;
  const card = state.cards.find((row) => row.id === state.current);
  const ready = state.cards.filter((row) => row.stage === "ready");
  return (
    <div className="deck">
      <IconButton
        icon={GitFork}
        label="打开设计版本树"
        onClick={() => open("versions")}
      />
      <div className="versions">
        <button
          aria-pressed={state.current === "original"}
          onClick={() => send({ type: "select", id: "original" })}
          disabled={state.server !== "ready"}
        >
          <Layers />
          原版
        </button>
        {state.cards.map((entry, i) => (
          <button
            className="version"
            key={entry.id}
            disabled={entry.stage !== "ready"}
            data-card={entry.id}
            title={entry.reason ?? entry.summary}
            aria-label={"候选 " + badge(i) + " " + entry.name}
            aria-pressed={state.current === entry.id}
            onClick={() => send({ type: "select", id: entry.id })}
          >
            <span className="letter">{badge(i)}</span>
            <span className="truncate">{entry.name}</span>
            {entry.id === state.kept && <Check />}
          </button>
        ))}
      </div>
      {ready.length > 0 && (
        <>
          <IconButton
            label="上一版"
            icon={ChevronLeft}
            onClick={() => send({ type: "flip", step: -1 })}
          />
          <IconButton
            label="下一版"
            icon={ChevronRight}
            onClick={() => send({ type: "flip", step: 1 })}
          />
        </>
      )}
      <span className="grow" />
      {scale > 0 &&
        !state.compare &&
        !state.demo &&
        state.server === "ready" && (
          <button
            className="zoom-readout"
            title={state.viewport ? "以 100% 显示，宽度自适应" : "恢复固定视口"}
            aria-label={state.viewport ? "按实际大小预览" : "恢复固定视口"}
            onClick={() => {
              if (state.viewport)
                previousWidth.current = state.viewport as 1280 | 1440 | 1920;
              send({
                type: "viewport",
                width: state.viewport ? 0 : previousWidth.current,
              });
            }}
          >
            <ZoomIn />
            {scale}%
          </button>
        )}
      {metric && !state.demo && (
        <span
          className="score"
          title={
            "最低可测对比度，已测 " +
            metric.tested +
            " 处，待看 " +
            metric.unknown +
            " 处"
          }
        >
          <Contrast />
          {metric.min == null ? "待复核" : metric.min.toFixed(2) + "∶1"}
        </span>
      )}
      {card?.track === "source" && (
        <IconButton
          icon={FileDiff}
          label="审查差异"
          onClick={() => {
            open("diff");
            if (
              state.review?.candidate !== card.id ||
              state.review?.stage === "blocked"
            )
              send({ type: "prepare" });
          }}
        />
      )}
      {card && (
        <button
          className="keep"
          aria-pressed={state.kept === card.id}
          onClick={() => send({ type: "pin" })}
        >
          <Check />
          {state.kept === card.id ? "已留用" : "留用"}
        </button>
      )}
      {!state.cards.length && (
        <span className="minor">
          {state.picking
            ? "点击网页中的目标"
            : state.demo
              ? "组件演示"
              : state.compare
                ? "同宽对照"
                : "网页预览"}
        </span>
      )}
    </div>
  );
}
export function Canvas({
  focused,
  expand,
}: {
  focused: boolean;
  expand: () => void;
}) {
  const { state, send } = useLab();
  const slot = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const ratio = Math.round(
    (100 * Math.floor((width - 10) / 2)) / (state.viewport || width || 1),
  );
  const options = [
    { id: "original", name: "原版" },
    ...state.cards.flatMap((card, index) =>
      card.stage === "ready"
        ? [{ id: card.id, name: badge(index) + " · " + card.name }]
        : [],
    ),
  ];
  const selected =
    options.find((item) => item.id === state.current)?.name ?? "当前版";
  const baseline = options.filter(
    (item) =>
      item.id !== state.current &&
      (item.id === "original" ||
        state.cards.some(
          (card) => card.id === item.id && card.track === "source",
        )),
  );
  useLayoutEffect(() => {
    const node = slot.current!;
    const measure = () => {
      const rect = node.getBoundingClientRect();
      setWidth(Math.floor(rect.right) - Math.ceil(rect.x));
      send({
        type: "bounds",
        x: Math.ceil(rect.x),
        y: Math.ceil(rect.y),
        width: Math.max(0, Math.floor(rect.right) - Math.ceil(rect.x)),
        height: Math.max(0, Math.floor(rect.bottom) - Math.ceil(rect.y)),
      });
    };
    const resize = new ResizeObserver(measure);
    resize.observe(node);
    window.addEventListener("resize", measure);
    measure();
    return () => {
      resize.disconnect();
      window.removeEventListener("resize", measure);
      send({ type: "bounds", x: 0, y: 0, width: 0, height: 0 });
    };
  }, [send, state.compare, state.active]);
  return (
    <main className="canvas" data-pair={state.compare}>
      {!state.active && state.demo ? (
        <div className="deck kb-deck">
          <strong>知识库 · 独立演示</strong>
          <span className="grow" />
          <button onClick={() => send({ type: "endDemo" })}>返回项目库</button>
        </div>
      ) : state.board ? (
        <ReviewTools />
      ) : (
        <Deck
          scale={
            state.demo || !state.viewport
              ? 100
              : Math.round((100 * width) / state.viewport)
          }
        />
      )}
      {state.compare && (
        <div className="pair-head">
          <div>
            <span>对照</span>
            {baseline.length > 1 ? (
              <select
                aria-label="左侧对照版本"
                value={state.compareId}
                onChange={(event) =>
                  send({ type: "compareTo", id: event.target.value })
                }
              >
                {baseline.map((row) => (
                  <option key={row.id} value={row.id}>
                    {row.name}
                  </option>
                ))}
              </select>
            ) : (
              <strong className="truncate">
                {options.find((row) => row.id === state.compareId)?.name ??
                  "原版"}
              </strong>
            )}
            <button
              className="sync-state"
              title="仅联动可识别的非表单选项组、展开与滚动，不复制输入内容"
              aria-pressed={state.linkViews}
              aria-label="联动比较"
              onClick={() => send({ type: "linkViews" })}
            >
              {state.linkViews ? (state.align ?? "对齐中") : "已独立"}
            </button>
            <button
              aria-label="重新对齐"
              onClick={() => send({ type: "align" })}
            >
              <RefreshCw />
            </button>
          </div>
          <div>
            <span>当前</span>
            <strong className="truncate">{selected}</strong>
            <code>{ratio}%</code>
            <span className="grow" />
            <button
              className={ratio <= 50 && !focused ? "focus-in" : ""}
              onClick={expand}
            >
              {focused ? <Minimize2 /> : <Maximize2 />}
              {focused ? "恢复布局" : "专注对比"}
            </button>
          </div>
        </div>
      )}
      <div className="preview-rim">
        <div
          className="native-slot"
          ref={slot}
          aria-label="原生项目预览"
          data-active={state.current}
        >
          {state.server !== "ready" && !state.demo && (
            <div className="center-message">
              {state.server === "starting" ? (
                <>
                  <LoaderCircle className="spin" />
                  <b>启动本机预览…</b>
                </>
              ) : (
                <>
                  <ZoomIn />
                  <b>预览暂未连接</b>
                  <button onClick={() => send({ type: "reload" })}>
                    重新挂载
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
export function Footer() {
  const { state, send, open } = useLab();
  const { task, notice } = state;
  const [tick, setTick] = useState(Date.now);
  useEffect(() => {
    if (task?.status !== "running") return;
    const id = setInterval(() => setTick(Date.now()), 1000);
    return () => clearInterval(id);
  }, [task?.status]);
  const label = {
    ready: "运行中",
    starting: "启动中",
    offline: "未启动",
    error: "启动失败",
  }[state.server];
  return (
    <footer className="statusbar">
      <span>
        <Circle className={"dot " + state.server} />
        {state.url ? "本地 · " + new URL(state.url).port : label}
      </span>
      <button
        onClick={() =>
          state.connection.phase === "online"
            ? open("jobs")
            : send({ type: "reconnect" })
        }
        title={state.connection.message}
      >
        <Circle className={"dot " + state.connection.phase} />
        Codex{" "}
        {state.connection.phase === "online"
          ? "已连接"
          : state.connection.phase === "connecting"
            ? "连接中"
            : "重连"}
      </button>
      <span className="rule" />
      {notice ? (
        <div
          role={notice.level === "error" ? "alert" : "status"}
          className={"notice " + notice.level}
        >
          <span className="truncate" title={notice.message}>
            {notice.message}
          </span>
          {notice.path && (
            <button
              onClick={() => send({ type: "copy", kind: "evidence" })}
              title={notice.path}
            >
              复制路径
            </button>
          )}
          <IconButton
            icon={X}
            label="关闭通知"
            onClick={() => send({ type: "dismiss" })}
          />
        </div>
      ) : state.picking ? (
        <span>拾取中，Esc 退出</span>
      ) : !task ? (
        <span className="safe">
          <ShieldCheck />
          本机隔离 · 不修改业务数据
        </span>
      ) : null}
      {task && (
        <div className="task-status">
          <button onClick={() => open("jobs")}>
            <span className="truncate">{task.phase}</span> · {task.done}/
            {task.count} · {elapsed((task.ended ?? tick) - task.started)}
          </button>
          {task.status === "running" ? (
            <>
              <progress max={task.count} value={task.done || undefined} />
              <button onClick={() => send({ type: "cancel" })}>取消</button>
            </>
          ) : (
            task.retryable && (
              <button onClick={() => send({ type: "retry" })}>重试</button>
            )
          )}
        </div>
      )}
      <span className="grow" />
      {state.history.some((row) => row.canUndo) && (
        <button onClick={() => send({ type: "undo" })}>
          <RotateCcw />
          撤销写回
        </button>
      )}
    </footer>
  );
}

export function Preferences() {
  const { state, send, theme, cycleTheme } = useLab();
  const themeLabel =
    theme === "dark" ? "深色" : theme === "light" ? "浅色" : "跟随系统";
  const ThemeIcon = theme === "dark" ? Moon : theme === "light" ? Sun : Monitor;
  return (
    <>
      <button
        className="theme-toggle"
        aria-label={"切换外观，当前" + themeLabel}
        title={"切换外观（当前：" + themeLabel + "）"}
        onClick={cycleTheme}
      >
        <ThemeIcon />
        {themeLabel}
      </button>
      <button
        aria-pressed={state.motion === "reduce"}
        onClick={() =>
          send({
            type: "motion",
            mode: state.motion === "reduce" ? "no-preference" : "reduce",
          })
        }
      >
        <MonitorDot />
        {state.motion === "reduce" ? "减弱动态" : "普通动态"}
      </button>
    </>
  );
}
