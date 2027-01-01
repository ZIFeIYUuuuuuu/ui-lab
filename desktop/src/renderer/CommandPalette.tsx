import {
  BookOpen,
  Camera,
  Check,
  CodeXml,
  Columns2,
  Command,
  FileDiff,
  Folder,
  FolderPlus,
  GitFork,
  Globe2,
  Grid2X2,
  Layers,
  LayoutGrid,
  MessageCircle,
  Monitor,
  MonitorDot,
  Moon,
  MousePointer2,
  PanelLeft,
  PanelLeftOpen,
  PanelRight,
  PanelsTopLeft,
  Pause,
  Plug,
  RefreshCw,
  RotateCcw,
  ScanEye,
  ScanSearch,
  Search,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Terminal,
  Video,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { badge, useLab } from "./ui";

type PaletteItem = {
  id: string;
  group: string;
  title: string;
  subtitle?: string;
  shortcut?: string;
  keywords?: string;
  icon: LucideIcon;
  active?: boolean;
  run: () => void;
};

function matches(item: PaletteItem, tokens: string[]) {
  if (!tokens.length) return true;
  const haystack = [
    item.title,
    item.subtitle ?? "",
    item.group,
    item.keywords ?? "",
  ]
    .join(" ")
    .toLowerCase();
  return tokens.every((token) => haystack.includes(token));
}

export function CommandPalette({
  open: isOpen,
  onClose,
  left,
  right,
  toggleLeft,
  toggleRight,
}: {
  open: boolean;
  onClose: () => void;
  left: boolean;
  right: boolean;
  toggleLeft: () => void;
  toggleRight: () => void;
}) {
  const {
    state,
    catalog,
    methods,
    send,
    open,
    setExplorer,
    lookup,
    theme,
    setTheme,
  } = useLab();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const composing = useRef(false);
  const suspendedRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      previousFocus.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      setQuery("");
      setSelected(0);
      if (!suspendedRef.current) {
        suspendedRef.current = true;
        send({ type: "overlay", open: true });
      }
      const frame = requestAnimationFrame(() => inputRef.current?.focus());
      return () => cancelAnimationFrame(frame);
    }
    if (suspendedRef.current) {
      suspendedRef.current = false;
      send({ type: "overlay", open: false });
      const prev = previousFocus.current;
      previousFocus.current = null;
      if (prev && prev.isConnected) prev.focus({ preventScroll: true });
    }
  }, [isOpen, send]);

  useEffect(() => {
    if (!isOpen) return;
    const onEscape = (event: KeyboardEvent) => {
      if (
        event.key === "Escape" &&
        !composing.current &&
        !event.isComposing &&
        event.keyCode !== 229
      ) {
        event.preventDefault();
        onClose();
      }
    };
    document.addEventListener("keydown", onEscape);
    return () => document.removeEventListener("keydown", onEscape);
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      if (suspendedRef.current) {
        suspendedRef.current = false;
        send({ type: "overlay", open: false });
      }
    };
  }, [send]);

  const items = useMemo(() => {
    if (!isOpen) return [] as PaletteItem[];
    const result: PaletteItem[] = [];
    const activeProject = state.projects.find((p) => p.id === state.active);
    const ready = !!activeProject && state.server === "ready";
    const busy = state.task?.status === "running";

    // 1. Quick actions
    if (ready && !state.board) {
      result.push({
        id: "action:pick",
        group: "快捷操作",
        title: state.picking ? "取消拾取网页部件" : "拾取网页部件",
        subtitle: "在预览页面中点选任意组件开始设计",
        shortcut: "⌥ A",
        keywords: "pick inspect select element 选择 拾取 部件",
        icon: MousePointer2,
        active: state.picking,
        run: () => send({ type: "pick" }),
      });
    }
    if (ready && !state.demo && !state.compare && !state.picking && !busy) {
      result.push({
        id: "action:snapshot",
        group: "快捷操作",
        title: "定格并评论当前画面",
        subtitle: "暂停动画并标注修改意见",
        shortcut: "⌥ P",
        keywords: "freeze pause snapshot comment 评论 定格 标注",
        icon: Pause,
        run: () => send({ type: "notes", action: { op: "snapshot" } }),
      });
      result.push({
        id: "action:board",
        group: "快捷操作",
        title: state.board ? "结束评论走查" : "进入评论走查",
        subtitle: "在页面上查看或添加意见",
        keywords: "notes comments walkthrough 评论 走查",
        icon: MessageCircle,
        active: !!state.board,
        run: () =>
          send({
            type: "notes",
            action: { op: state.board ? "leave" : "enter" },
          }),
      });
    }
    if (ready) {
      result.push({
        id: "action:compare",
        group: "快捷操作",
        title: state.compare ? "退出并排比较" : "开启并排比较",
        subtitle: "同宽对照原版与候选版本",
        keywords: "compare side by side diff 并排 对照",
        icon: Columns2,
        active: state.compare,
        run: () => send({ type: "compare" }),
      });
      result.push({
        id: "action:page-layout",
        group: "快捷操作",
        title: "整页排版设计",
        subtitle: "针对整个页面进行结构与布局探索",
        keywords: "page layout redesign 整页 排版",
        icon: LayoutGrid,
        run: () => send({ type: "design", action: { op: "page" } }),
      });
      if (state.connection.phase === "online" && !busy && !state.picking) {
        result.push({
          id: "action:diagnose",
          group: "快捷操作",
          title: "AI 诊断当前页面",
          subtitle: "扫描布局与交互问题并给出优化建议",
          keywords: "diagnose audit coach ai 诊断 体检",
          icon: Sparkles,
          run: () => {
            setExplorer(null);
            open("design");
            send({ type: "diagnose" });
          },
        });
      }
      result.push({
        id: "action:screenshot",
        group: "快捷操作",
        title: "保存无损 PNG 截图",
        subtitle: "导出当前预览画面",
        keywords: "screenshot capture png 截图",
        icon: Camera,
        run: () => send({ type: "screenshot" }),
      });
      result.push({
        id: "action:record",
        group: "快捷操作",
        title: state.recording ? "停止录制预览" : "录制交互预览",
        subtitle: "捕获页面交互动效过程",
        keywords: "record video motion 录屏 录制",
        icon: Video,
        active: state.recording,
        run: () => send({ type: "record" }),
      });
      result.push({
        id: "action:reload",
        group: "快捷操作",
        title: "重新挂载项目预览",
        subtitle: activeProject.name,
        keywords: "reload refresh restart 刷新 重载 挂载",
        icon: RefreshCw,
        run: () => send({ type: "reload" }),
      });
    }
    if (state.history.some((row) => row.canUndo)) {
      result.push({
        id: "action:undo",
        group: "快捷操作",
        title: "撤销最近写回",
        subtitle: "安全回滚上一次写回的源码改动",
        keywords: "undo rollback revert 撤销 回滚",
        icon: RotateCcw,
        run: () => send({ type: "undo" }),
      });
    }
    result.push({
      id: "action:open-dir",
      group: "快捷操作",
      title: "打开本地项目目录",
      subtitle: "选择 Vite 或 Next.js 前端目录",
      shortcut: "⌘ O",
      keywords: "open folder directory project 打开 目录 项目",
      icon: FolderPlus,
      run: () => send({ type: "directory" }),
    });
    if (activeProject) {
      result.push({
        id: "action:stop",
        group: "快捷操作",
        title: "关闭当前项目预览",
        subtitle: "停止 " + activeProject.name + " 的预览服务",
        keywords: "stop close preview 关闭 停止 预览",
        icon: PanelLeftOpen,
        run: () => {
          send({ type: "stop" });
          setExplorer(null);
        },
      });
    }

    // 2. Appearance & Workspace
    result.push(
      {
        id: "theme:dark",
        group: "外观与视图",
        title: "切换为深色外观",
        subtitle: "夜间与专注设计模式",
        keywords: "dark mode theme appearance 深色 暗黑 主题 外观",
        icon: Moon,
        active: theme === "dark",
        run: () => setTheme("dark"),
      },
      {
        id: "theme:light",
        group: "外观与视图",
        title: "切换为浅色外观",
        subtitle: "明亮纸感工作台",
        keywords: "light mode theme appearance 浅色 明亮 主题 外观",
        icon: Sun,
        active: theme === "light",
        run: () => setTheme("light"),
      },
      {
        id: "theme:system",
        group: "外观与视图",
        title: "外观跟随系统",
        subtitle: "随 macOS 外观自动切换",
        keywords: "system auto theme appearance 系统 自动 主题 外观",
        icon: Monitor,
        active: theme === "system",
        run: () => setTheme("system"),
      },
      {
        id: "motion:toggle",
        group: "外观与视图",
        title:
          state.motion === "reduce"
            ? "切换为普通动态"
            : "切换为减弱动态 (Reduce Motion)",
        subtitle: "同步预览与工作台动效偏好",
        keywords: "motion reduce animation 动效 减弱",
        icon: MonitorDot,
        active: state.motion === "reduce",
        run: () =>
          send({
            type: "motion",
            mode: state.motion === "reduce" ? "no-preference" : "reduce",
          }),
      },
      {
        id: "layout:left",
        group: "外观与视图",
        title: left ? "收起左侧项目栏" : "展开左侧项目栏",
        keywords: "sidebar left panel toggle 侧边栏 左栏",
        icon: PanelLeft,
        run: toggleLeft,
      },
      {
        id: "layout:right",
        group: "外观与视图",
        title: right ? "收起右侧工作面板" : "展开右侧工作面板",
        keywords: "inspector right panel toggle 右栏 面板",
        icon: PanelRight,
        run: toggleRight,
      },
    );

    // 3. Panels & Navigation
    result.push(
      {
        id: "nav:home",
        group: "工作面板",
        title: "项目库",
        subtitle: "管理本机已挂载的前端项目",
        keywords: "library home projects 项目库 首页",
        icon: LayoutGrid,
        run: () => setExplorer("library"),
      },
      {
        id: "nav:discover",
        group: "工作面板",
        title: "从 Codex 发现项目",
        subtitle: state.connection.projects.length + " 个工作区",
        keywords: "codex discover remote 发现",
        icon: Command,
        run: () => setExplorer("discover"),
      },
      {
        id: "nav:studio",
        group: "工作面板",
        title: "设计台 · 主题与动效",
        subtitle: "提取色板、调校主题变量与参考动效",
        keywords: "studio theme motion tokens 设计台 主题 动效",
        icon: PanelsTopLeft,
        run: () => {
          if (state.active) setExplorer(null);
          open("studio");
        },
      },
      {
        id: "nav:knowledge",
        group: "工作面板",
        title: "知识库 · 规则与配方",
        subtitle: "查阅设计方法、交互规范与适配依据",
        keywords: "knowledge rules recipes 知识库 规则 配方",
        icon: BookOpen,
        run: () => {
          if (state.active) setExplorer(null);
          open("knowledge");
        },
      },
    );

    if (activeProject) {
      result.push(
        {
          id: "nav:design",
          group: "工作面板",
          title: "抽卡面板",
          subtitle: "拾取部件、配置参考并生成设计方案",
          keywords: "design draw gacha 抽卡 设计",
          icon: SlidersHorizontal,
          run: () => {
            setExplorer(null);
            open("design");
          },
        },
        {
          id: "nav:library",
          group: "工作面板",
          title: "组件库",
          subtitle: catalog.length + " 个可参考交互与组件",
          keywords: "components catalog library 组件库",
          icon: Grid2X2,
          run: () => {
            setExplorer(null);
            open("library");
          },
        },
        {
          id: "nav:diff",
          group: "工作面板",
          title: "代码差异 (Diff)",
          subtitle: "审查文件变更、验证动效并写回项目",
          keywords: "diff review commit 差异 写回",
          icon: FileDiff,
          run: () => {
            setExplorer(null);
            open("diff");
          },
        },
        {
          id: "nav:jobs",
          group: "工作面板",
          title: "任务与会话",
          subtitle: "查看 Codex 生成进度与交接记录",
          keywords: "jobs tasks sessions codex 任务 会话",
          icon: Terminal,
          run: () => {
            setExplorer(null);
            open("jobs");
          },
        },
        {
          id: "nav:versions",
          group: "工作面板",
          title: "设计版本树",
          subtitle: state.versions.length + " 个历史版本与分支",
          keywords: "versions tree history 分支 版本树",
          icon: GitFork,
          run: () => {
            setExplorer(null);
            open("versions");
          },
        },
      );
      if (ready && !state.board && !state.demo) {
        result.push({
          id: "nav:scan",
          group: "工作面板",
          title: "项目扫描 · 组件与变量",
          subtitle: "分析项目路由、设计变量与组件定义",
          keywords: "scan tokens components audit 扫描 变量",
          icon: ScanSearch,
          run: () => {
            setExplorer(null);
            lookup("scan");
          },
        });
      }
      if (!state.board) {
        result.push(
          {
            id: "nav:quality",
            group: "工作面板",
            title: "视觉评审 · 自动迭代",
            subtitle: "独立看图检查视觉质量与一致性",
            keywords: "quality visual review audit 视觉 评审",
            icon: ScanEye,
            run: () => {
              setExplorer(null);
              open("quality");
            },
          },
          {
            id: "nav:mcp",
            group: "工作面板",
            title: "只读 MCP",
            subtitle: "连接外部只读评审与上下文服务",
            keywords: "mcp server bridge 只读",
            icon: Plug,
            run: () => {
              setExplorer(null);
              open("mcp");
            },
          },
        );
      }
    }

    // 4. Active project routes & cards
    if (ready && state.pages.length > 1) {
      for (const route of state.pages) {
        result.push({
          id: "route:" + route,
          group: "页面路由",
          title: route === "/" ? "首页 (/)" : route,
          subtitle: activeProject.name,
          keywords: "route page url 路由 页面 " + route,
          icon: Globe2,
          active: route === activeProject.route,
          run: () => {
            setExplorer(null);
            send({ type: "route", route });
          },
        });
      }
    }
    if (ready && state.cards.length > 0) {
      result.push({
        id: "card:original",
        group: "当前候选",
        title: "切换到原版",
        subtitle: activeProject.branch,
        keywords: "original baseline 原版",
        icon: Layers,
        active: state.current === "original",
        run: () => send({ type: "select", id: "original" }),
      });
      state.cards.forEach((card, index) => {
        if (card.stage !== "ready") return;
        result.push({
          id: "card:" + card.id,
          group: "当前候选",
          title: "候选 " + badge(index) + " · " + card.name,
          subtitle: card.summary,
          keywords: "card candidate version 候选 " + badge(index),
          icon: CodeXml,
          active: state.current === card.id,
          run: () => send({ type: "select", id: card.id }),
        });
      });
    }

    // 5. Projects
    for (const project of state.projects) {
      result.push({
        id: "project:" + project.id,
        group: "本地项目",
        title: project.name,
        subtitle: project.framework + " · " + project.branch + " · " + project.route,
        keywords: "project switch mount 项目 " + project.dir,
        icon: Folder,
        active: project.id === state.active,
        run: () => {
          if (project.id !== state.active || state.server !== "ready")
            send({ type: "mount", id: project.id });
          setExplorer(null);
          open("design");
        },
      });
    }
    for (const remote of state.connection.projects) {
      remote.roots.forEach((dir, index) => {
        if (state.projects.some((p) => p.dir === dir)) return;
        result.push({
          id: "remote:" + remote.id + ":" + index,
          group: "Codex 工作区",
          title: remote.name,
          subtitle: dir.split("/").slice(-2).join("/"),
          keywords: "codex project discover " + dir,
          icon: Command,
          run: () => {
            send({ type: "discover", id: remote.id, index });
            setExplorer(null);
          },
        });
      });
    }

    return result;
  }, [
    isOpen,
    state,
    catalog.length,
    theme,
    left,
    right,
    send,
    open,
    setExplorer,
    lookup,
    setTheme,
    toggleLeft,
    toggleRight,
  ]);

  const filtered = useMemo(() => {
    if (!isOpen) return [] as PaletteItem[];
    const trimmed = query.trim().toLowerCase();
    const tokens = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    const base = items.filter((item) => matches(item, tokens));
    if (!tokens.length) return base;

    // When searching, also surface matching catalog components & design methods.
    const extras: PaletteItem[] = [];
    for (const entry of catalog) {
      if (extras.length >= 8) break;
      const hay = [entry.name, entry.en, entry.id, entry.category, entry.summary]
        .join(" ")
        .toLowerCase();
      if (tokens.every((t) => hay.includes(t))) {
        extras.push({
          id: "catalog:" + entry.id,
          group: "组件库",
          title: entry.name,
          subtitle: entry.category + " · " + entry.id,
          icon: Grid2X2,
          active: state.references.includes(entry.id),
          run: () => {
            if (state.active) setExplorer(null);
            lookup(entry.id);
          },
        });
      }
    }
    let methodHits = 0;
    for (const method of methods) {
      if (methodHits >= 4) break;
      const hay = [method.title, method.id, method.summary, method.scene]
        .join(" ")
        .toLowerCase();
      if (tokens.every((t) => hay.includes(t))) {
        methodHits++;
        extras.push({
          id: "method:" + method.id,
          group: "设计方法",
          title: method.title,
          subtitle: method.summary,
          icon: BookOpen,
          run: () => {
            if (state.active) setExplorer(null);
            lookup("method/" + method.id);
          },
        });
      }
    }
    return [...base, ...extras];
  }, [
    isOpen,
    query,
    items,
    catalog,
    methods,
    state.references,
    state.active,
    setExplorer,
    lookup,
  ]);

  const safeIndex = filtered.length
    ? Math.min(selected, filtered.length - 1)
    : 0;

  useEffect(() => {
    if (!isOpen) return;
    const node = listRef.current?.querySelector<HTMLElement>(
      `[data-palette-index="${safeIndex}"]`,
    );
    node?.scrollIntoView({ block: "nearest" });
  }, [safeIndex, isOpen]);

  if (!isOpen) return null;

  const execute = (item: PaletteItem) => {
    // Release native WebContentsView suspension synchronously before running
    // actions like pick() or compare() that expect mounted views.
    if (suspendedRef.current) {
      suspendedRef.current = false;
      send({ type: "overlay", open: false });
    }
    onClose();
    item.run();
  };

  // Group items while preserving original order
  const sections: { label: string; rows: { item: PaletteItem; index: number }[] }[] = [];
  filtered.forEach((item, index) => {
    const last = sections.at(-1);
    if (last && last.label === item.group) {
      last.rows.push({ item, index });
    } else {
      sections.push({ label: item.group, rows: [{ item, index }] });
    }
  });

  const activeId = filtered[safeIndex]
    ? "palette-opt-" + safeIndex
    : undefined;

  return (
    <div
      className="palette-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="palette-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="命令面板"
      >
        <div className="palette-head">
          <Search />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-listbox"
            aria-activedescendant={activeId}
            aria-label="搜索命令、项目、页面或组件"
            placeholder="输入命令、切换项目、搜索组件或切换外观…"
            value={query}
            onCompositionStart={() => {
              composing.current = true;
            }}
            onCompositionEnd={() => {
              composing.current = false;
            }}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelected(0);
            }}
            onKeyDown={(event) => {
              if (
                composing.current ||
                event.nativeEvent.isComposing ||
                event.keyCode === 229
              )
                return;
              if (event.key === "Escape") {
                event.preventDefault();
                onClose();
                return;
              }
              if (event.key === "ArrowDown") {
                event.preventDefault();
                if (filtered.length)
                  setSelected((safeIndex + 1) % filtered.length);
                return;
              }
              if (event.key === "ArrowUp") {
                event.preventDefault();
                if (filtered.length)
                  setSelected(
                    (safeIndex - 1 + filtered.length) % filtered.length,
                  );
                return;
              }
              if (event.key === "Enter") {
                const chosen = filtered[safeIndex];
                if (chosen) {
                  event.preventDefault();
                  execute(chosen);
                }
              }
            }}
          />
          <kbd className="palette-esc" onClick={onClose}>
            Esc
          </kbd>
        </div>

        <div
          ref={listRef}
          id="palette-listbox"
          className="palette-list"
          role="listbox"
          aria-label="命令列表"
        >
          {sections.map((section) => (
            <div className="palette-group" key={section.label}>
              <div className="palette-group-title">{section.label}</div>
              {section.rows.map(({ item, index }) => {
                const Icon = item.icon;
                const isSelected = index === safeIndex;
                return (
                  <button
                    key={item.id}
                    id={"palette-opt-" + index}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    data-palette-index={index}
                    className={
                      "palette-item" + (isSelected ? " is-selected" : "")
                    }
                    onMouseEnter={() => setSelected(index)}
                    onClick={() => execute(item)}
                  >
                    <span className="palette-icon">
                      <Icon />
                    </span>
                    <span className="palette-text">
                      <strong className="truncate">{item.title}</strong>
                      {item.subtitle && (
                        <small className="truncate">{item.subtitle}</small>
                      )}
                    </span>
                    {item.active && (
                      <span className="palette-check" aria-label="当前已启用">
                        <Check />
                      </span>
                    )}
                    {item.shortcut && <kbd>{item.shortcut}</kbd>}
                  </button>
                );
              })}
            </div>
          ))}
          {!sections.length && (
            <div className="palette-empty">
              <Search />
              <p>未找到与「{query.trim()}」匹配的命令或组件</p>
            </div>
          )}
        </div>

        <div className="palette-foot">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> 选择
          </span>
          <span>
            <kbd>↵</kbd> 执行
          </span>
          <span>
            <kbd>Esc</kbd> 关闭
          </span>
          <span className="grow" />
          <span className="palette-count">{filtered.length} 项可用</span>
        </div>
      </div>
    </div>
  );
}
