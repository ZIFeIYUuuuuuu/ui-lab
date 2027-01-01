import { Preferences } from "./Canvas";
import {
  Settings,
  Blocks,
  ScanSearch,
  BookOpen,
  PanelsTopLeft,
  ScanEye,
  Plug,
} from "lucide-react";
import { Cover, ProjectGlyph } from "./StudioArt";
import { useState } from "react";
import {
  ArrowUpRight,
  BadgeCheck,
  Check,
  ChevronDown,
  ChevronRight,
  CodeXml,
  Command,
  Folder,
  FolderOpen,
  FolderPlus,
  GitFork,
  GitBranch,
  GitCommitHorizontal,
  History,
  LayoutGrid,
  List,
  ArrowRight,
  CornerDownRight,
  LoaderCircle,
  PanelLeftOpen,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
} from "lucide-react";
import { useLab, IconButton, badge } from "./ui";

function Branches() {
  const { state, send, open } = useLab();
  const [all, setAll] = useState(false);
  const project = state.projects.find((item) => item.id === state.active);
  if (!project) return null;
  return (
    <>
      <div className="section-label">
        工作树
        <IconButton
          label="刷新 Git 状态"
          icon={RefreshCw}
          onClick={() => send({ type: "refresh" })}
        />
      </div>
      {state.pages.length > 1 && (
        <div className="page-stack">
          {state.pages.map((path) => (
            <button
              key={path}
              className="nav-row"
              aria-pressed={path === project.route}
              title={path}
              data-route={path}
              disabled={state.server !== "ready" || path === project.route}
              onClick={() => send({ type: "route", route: path })}
            >
              <span className="truncate">
                {path === "/" ? "首页" : path.split("/").at(-1)}
              </span>
            </button>
          ))}
        </div>
      )}
      {state.lastDesign &&
        state.current === "original" &&
        state.versions.some(
          (v) => v.id === state.lastDesign && v.available,
        ) && (
          <button
            className="text-action"
            onClick={() =>
              send({
                type: "design",
                action: { op: "restore", id: state.lastDesign! },
              })
            }
          >
            恢复上次设计
          </button>
        )}
      {!!state.appliedCount && (
        <div className="applied-hint">
          {state.appliedVersion
            ? "V" +
              (state.versions.findIndex((v) => v.id === state.appliedVersion) +
                1) +
              " 已写回"
            : "已核对项目改动"}{" "}
          · 可继续拾取和修改
        </div>
      )}
      <div className="tree">
        <button
          className="nav-row tree-root"
          aria-pressed={state.current === "original"}
          disabled={state.server !== "ready"}
          onClick={() => send({ type: "select", id: "original" })}
        >
          <GitBranch />
          <span className="truncate">{project.branch}</span>
          <small data-clean={project.clean}>
            {state.appliedCount
              ? "已写回 " + state.appliedCount + " 轮"
              : project.clean
                ? "干净"
                : project.repository
                  ? "有修改"
                  : "仅预览"}
          </small>
        </button>
        {state.cards.map((card, i) => (
          <button
            key={card.id}
            className="nav-row indented"
            aria-pressed={card.id === state.current}
            title={card.reason ?? card.summary}
            onClick={() =>
              card.stage === "ready"
                ? send({ type: "select", id: card.id })
                : open("jobs")
            }
          >
            <span className="letter">{badge(i)}</span>
            <span className="truncate">{card.name}</span>
            {state.kept === card.id ? (
              <Check />
            ) : card.stage === "ready" ? null : (
              <small>
                {["blocked", "error"].includes(card.stage)
                  ? "拦截"
                  : card.stage === "cancelled"
                    ? "取消"
                    : "处理中"}
              </small>
            )}
          </button>
        ))}
        {!state.cards.length && (
          <p className="minor tree-empty">
            <CornerDownRight /> 候选方案将显示在这里
          </p>
        )}
      </div>
      <button className="nav-row tree-link" onClick={() => open("versions")}>
        <GitFork />
        版本树 <small>{state.versions.length}</small>
      </button>
      {state.saved && (
        <>
          <div className="section-label">本机留用</div>
          <button
            className="nav-row"
            aria-label="重开留用版"
            title={"重开 " + state.saved.name}
            disabled={
              state.server !== "ready" ||
              state.task?.status === "running" ||
              (!project.clean && state.saved.track === "source")
            }
            onClick={() => {
              open("design");
              send({ type: "reopen" });
            }}
          >
            <BadgeCheck />
            <span className="truncate">{state.saved.name}</span>
            <ArrowUpRight className="trailing" />
          </button>
        </>
      )}
      <div className="section-label">
        写回记录 <History size={14} />
      </div>
      {state.history.length ? (
        state.history.slice(0, all ? state.history.length : 3).map((item) => (
          <div key={item.id} className="history-entry">
            {item.type === "undo" ? <RotateCcw /> : <GitCommitHorizontal />}
            <div>
              <strong className="truncate" title={item.name}>
                {item.type === "commit" ? "写回" : "回滚"} · {item.name}
              </strong>
              <small>
                {new Date(item.at).toLocaleString("zh-CN", {
                  month: "2-digit",
                  day: "2-digit",
                  hour: "2-digit",
                  minute: "2-digit",
                })}{" "}
                · {item.files} 个文件
              </small>
            </div>
            {item.canUndo && (
              <IconButton
                icon={RotateCcw}
                label="撤销最近写回"
                onClick={() => send({ type: "undo" })}
              />
            )}
          </div>
        ))
      ) : (
        <p className="minor empty-row">还没有写回记录</p>
      )}
      {state.history.length > 3 && (
        <button
          className="more-history"
          aria-expanded={all}
          onClick={() => setAll(!all)}
        >
          {all ? "收起记录" : "查看全部 " + state.history.length + " 条"}
          <ChevronDown />
        </button>
      )}
    </>
  );
}
export function Sidebar({
  home,
  discover,
}: {
  home: boolean;
  discover: boolean;
}) {
  const { state, send, open, setExplorer, tab, lookup } = useLab();
  const [settings, setSettings] = useState(false);
  const [expanded, setExpanded] = useState(true);
  return (
    <aside className="sidebar">
      <div className="side-content">
        <div className="side-primary">
          <button
            className="nav-row project-home"
            aria-label="项目库"
            aria-current={
              tab !== "gallery" && home && !discover ? "page" : undefined
            }
            onClick={() => {
              open("design");
              setExplorer(state.active && tab === "gallery" ? null : "library");
            }}
          >
            <LayoutGrid />
            项目工作台
          </button>
          <button
            className="nav-row"
            aria-pressed={tab === "gallery"}
            onClick={() => open("gallery")}
          >
            <Blocks />
            组件展厅
          </button>
          <button
            className="nav-row studio-open"
            aria-pressed={!home && tab === "studio"}
            onClick={() => {
              if (state.active) setExplorer(null);
              open("studio");
            }}
          >
            <PanelsTopLeft />
            设计台与知识
          </button>
        </div>
        <div className="section-label">学习与参考</div>
        <div>
          <button
            className="nav-row knowledge-open"
            aria-label="知识库"
            aria-pressed={tab === "knowledge"}
            onClick={() => {
              if (state.active) setExplorer(null);
              open("knowledge");
            }}
          >
            <BookOpen />
            知识库 <small>规则 · 配方</small>
          </button>
        </div>
        <div className="section-label">
          <button
            onClick={() => setExpanded(!expanded)}
            aria-expanded={expanded}
          >
            {expanded ? <ChevronDown /> : <ChevronRight />}本地项目
          </button>
          <IconButton
            label="打开本地目录"
            icon={Plus}
            onClick={() => send({ type: "directory" })}
          />
        </div>
        {expanded && (
          <>
            {state.projects.map((project) => (
              <button
                className="nav-row nav-project"
                key={project.id}
                aria-pressed={!home && project.id === state.active}
                title={project.dir}
                onClick={() => {
                  if (project.id !== state.active || state.server !== "ready")
                    send({ type: "mount", id: project.id });
                  setExplorer(null);
                  open("design");
                }}
              >
                <ProjectGlyph name={project.name} />
                <span className="truncate">{project.name}</span>
                {project.id === state.active && state.server === "starting" && (
                  <LoaderCircle className="spin" />
                )}
              </button>
            ))}
            <button
              className="nav-row subtle"
              aria-current={discover ? "page" : undefined}
              onClick={() => setExplorer("discover")}
            >
              <Command />从 Codex 发现
              <ArrowUpRight className="trailing" />
            </button>
          </>
        )}
        {state.active && (
          <>
            <div className="section-label side-divider">分析与评审</div>
            <button
              className="nav-row"
              data-scan-open=""
              aria-label="项目扫描"
              disabled={
                state.server !== "ready" || !!state.board || !!state.demo
              }
              onClick={() => {
                setExplorer(null);
                lookup("scan");
              }}
            >
              <ScanSearch />
              项目扫描 <small>组件 · 变量</small>
            </button>
            <button
              className="nav-row quality-open"
              aria-pressed={tab === "quality"}
              disabled={!!state.board}
              aria-label="视觉评审"
              onClick={() => {
                setExplorer(null);
                open("quality");
              }}
            >
              <ScanEye />
              视觉评审 <small>自动迭代</small>
            </button>
          </>
        )}
        {!home && <Branches key={state.active} />}
      </div>
      <div className="side-foot">
        {settings && (
          <section
            className="lab-settings"
            aria-label="设置与连接"
            onKeyDown={(e) => {
              if (e.key === "Escape") setSettings(false);
            }}
          >
            <Preferences />
            {state.active ? (
              <button
                className="nav-row quality-open"
                aria-pressed={tab === "mcp"}
                disabled={!!state.board}
                aria-label="只读 MCP"
                onClick={() => {
                  setExplorer(null);
                  open("mcp");
                  setSettings(false);
                }}
              >
                <Plug />
                只读 MCP
              </button>
            ) : (
              <small>挂载项目后可配置只读 MCP</small>
            )}
          </section>
        )}
        <button
          className="nav-row"
          aria-expanded={settings}
          onClick={() => setSettings(!settings)}
        >
          <Settings />
          设置与连接
        </button>
        <button className="nav-row" onClick={() => open("jobs")}>
          <CodeXml />
          任务与会话
          {state.task && (
            <small>
              {state.task.status === "running"
                ? "生成中"
                : state.task.done + "/" + state.task.count}
            </small>
          )}
        </button>
        {state.active && (
          <button
            className="nav-row"
            onClick={() => {
              send({ type: "stop" });
              setExplorer(null);
            }}
          >
            <PanelLeftOpen />
            关闭预览
          </button>
        )}
      </div>
    </aside>
  );
}

export function Explorer({ discover }: { discover: boolean }) {
  const { state, send, setExplorer } = useLab();
  const [search, setSearch] = useState("");
  const [list, setList] = useState(false);
  const rows = state.connection.projects
    .flatMap((item) =>
      item.roots.map((dir, index) => ({ ...item, dir, index })),
    )
    .filter(
      (item) =>
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.dir.toLowerCase().includes(search.toLowerCase()),
    );
  return (
    <section className="explorer" aria-label="项目库">
      <div className="library-heading">
        <div>
          <h1>{discover ? "从 Codex 发现" : "项目库"}</h1>
          <p>
            {discover
              ? "从本机 Codex 已接入的工作区快速打开前端项目。"
              : "挂载本地前端项目，在真实页面上探索、比较并迭代界面设计。"}
          </p>
        </div>
        <button
          className="solid open-dir"
          onClick={() => send({ type: "directory" })}
        >
          <FolderPlus />
          打开目录
        </button>
      </div>
      {!discover && (
        <div className="recent">
          <div className="section-label">
            <h2>
              本地项目 <span className="count">{state.projects.length}</span>
            </h2>
            <div
              className="switch-view segmented"
              role="group"
              aria-label="显示方式"
            >
              <IconButton
                icon={LayoutGrid}
                label="网格视图"
                pressed={!list}
                onClick={() => setList(false)}
              />
              <IconButton
                icon={List}
                label="列表视图"
                pressed={list}
                onClick={() => setList(true)}
              />
            </div>
          </div>
          <div className={list ? "local-projects list" : "local-projects grid"}>
            {state.projects.map((item) => (
              <button
                className="project-line local"
                key={item.id}
                title={item.dir}
                onClick={() => {
                  if (item.id !== state.active || state.server !== "ready")
                    send({ type: "mount", id: item.id });
                  setExplorer(null);
                }}
              >
                {!list && <Cover name={item.name} />}
                <span className="project-body">
                  <ProjectGlyph name={item.name} />
                  <span className="project-name">
                    <strong>{item.name}</strong>
                    <small>
                      {item.framework} <span>·</span> {item.route}
                    </small>
                  </span>
                  {item.branch && (
                    <code>
                      <GitBranch />
                      {item.branch}
                    </code>
                  )}
                  <ArrowRight />
                </span>
              </button>
            ))}
            {!state.projects.length && (
              <button
                className="open-empty"
                onClick={() => send({ type: "directory" })}
              >
                <Cover name="UI Lab" />
                <span>
                  <FolderOpen />
                  <strong>打开第一个项目</strong>
                  <small>选择本机的 Vite 或 Next.js 目录</small>
                </span>
              </button>
            )}
          </div>
        </div>
      )}
      <div className="project-list-head">
        <h2>
          {discover ? "项目目录" : "从 Codex 发现"}{" "}
          {state.connection.phase === "online" && (
            <span className="count">{rows.length}</span>
          )}
        </h2>
        <span className="grow" />
        <label className="search small-search">
          <Search />
          <input
            placeholder="筛选项目"
            aria-label="筛选项目"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <IconButton
          label="重新连接 Codex"
          icon={RefreshCw}
          onClick={() => send({ type: "reconnect" })}
        />
      </div>
      {state.connection.phase !== "online" && (
        <div className="quiet discover-wait">
          {state.connection.phase === "connecting" ? (
            <LoaderCircle className="spin" />
          ) : (
            <Command />
          )}
          {state.connection.message}
        </div>
      )}
      {rows.map((item) => (
        <button
          className="project-line discovered"
          key={item.id + item.index}
          title={item.dir}
          onClick={() => {
            const local = state.projects.find(
              (project) => project.dir === item.dir,
            );
            if (local) {
              if (state.active !== local.id || state.server !== "ready")
                send({ type: "mount", id: local.id });
            } else send({ type: "discover", id: item.id, index: item.index });
            setExplorer(null);
          }}
        >
          <span className="folder-shape">
            <Folder />
          </span>
          <span className="project-name">
            <strong>{item.name}</strong>
            <small>{item.dir.split("/").slice(-2).join("/")}</small>
          </span>
          {state.projects.some((project) => project.dir === item.dir) ? (
            <BadgeCheck />
          ) : (
            <ArrowUpRight />
          )}
        </button>
      ))}
      {!rows.length && state.connection.phase === "online" && (
        <p className="quiet">没有匹配的项目，可以直接打开本地目录。</p>
      )}
    </section>
  );
}
