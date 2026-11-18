"use client";
import { isEnterKey } from "@/lib/ime-composition";

/**
 * 画布左侧悬浮 Dock（浏览器插件式竖排工具栏）。
 * 样式（圆角/背景/边框/hover/日夜间主题）对齐底部工具栏 CanvasToolbar：
 * bg-card/border-border/text-foreground/hover:bg-accent —— 跟随主题,日间浅色、夜间深色。
 *
 * 六个按钮(上→下):
 *  ① ➕     新建画布 / 新建 AI 对话框(二级菜单)   —— 本期占位,后续接
 *  ② 🧩     创意库(近画布大面板:创意脚本+灵感库)   —— ✅已接(事件 moyag:canvas-open-scripts);
 *            2026-07-19 起为灵感库唯一入口(资料库 hub 的灵感库分区已撤)
 *  ③ 📁     项目库 / 资料库[品牌库 · 用户上传资料]   —— 资料库/品牌库在画布内就地展开;
 *            2026-07-20 起资料库收敛为画布覆盖面板(右侧栏只留 AI 对话,唯一入口在此)
 *  ④ 🔗     分享当前画布给多租户下的同事            —— 本期占位,后续接
 *  ⑤ ❓     使用说明书(弹窗)                        —— ✅本期完成
 *  ⑥ 《     隐藏本栏(留 》把手可拉回)              —— ✅本期完成
 */

import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { MotionControlGroup } from "@/components/moyag/MotionControlGroup";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { createPortal } from "react-dom";
import {
  FilePlus2,
  FileUp,
  ChevronRight,
  FolderKanban,
  FolderOpen,
  HelpCircle,
  Library,
  MessageSquarePlus,
  Package,
  PanelLeftClose,
  Palette,
  Plus,
  Share2,
  Sparkles,
  Upload,
  Video,
} from "lucide-react";
import type { ViewKey } from "@/store/moyag";
import { setResourcesInitialTab } from "@/components/moyag/views/resources-nav";
import { setCanvasInitialIntent, type CanvasIntent } from "@/lib/canvas-intent";
// 「重看本页引导」与「带我做一遍」两个入口现在归 HelpModal,本文件不再直接派发那两个事件
import { useMoyag } from "@/store/moyag";
import { getManual } from "@/lib/help/manuals";
import { HelpModal } from "@/components/moyag/help/HelpModal";
import { DockHandle, useEdgeReveal } from "@/components/moyag/edge-dock";
import { useChromePinned } from "@/components/moyag/chrome-pin";
import { cn } from "@/lib/utils";
import { BATCH_CUT_SKILL_ID, presentEditingSkillDescription, presentEditingSkillName, studioVideoSkillMode, SUPPORTED_EDITING_SKILL_IDS } from "@/lib/video-studio/editing-skill-constants";

interface CanvasDockProps {
  /** 顶层视图导航(项目库/资料库等) */
  onNavigate: (view: ViewKey) => void;
  /** 画布内=true(默认)。项目库/资料库/剪辑中心/个人中心等非画布页传 false:
   *  画布专属动作(新建/创意库/资料库/分享)改走「记意图 → 进画布 → 挂载后自动执行」 */
  inCanvas?: boolean;
  /** Editing workspace uses the neutral button treatment instead of the canvas accent. */
  quietAccent?: boolean;
  /** Automatic editing canvas quick actions mirrored from the chat composer. */
  onUploadMedia?: () => void;
  quickUploadMediaLabel?: string;
  onSelectTemplate?: (template: string, skillId?: string) => void;
  onUploadScript?: () => void;
  onUploadAsset?: () => void;
  /**
   * 变化即重放 1.6s 初亮(传当前视图/项目):左栏平时是藏着的,换了地方还不亮一下会让人找不到。
   *
   * 边缘唤出本身**不再是开关** —— 2026-08-13 用户定版:四个挂载点(画布/剪辑工作台/项目库/
   * 个人中心)统一都要这套手感。留个 autoHide 开关就是留一条没人走的死分支。
   */
  peekKey?: unknown;
}

// —— 跟随主题(日间浅色/夜间深色),圆角与按钮样式对齐底部工具栏 CanvasToolbar;
//    壳面改 canvas-dock-surface:bg-card 半透明渐变在浏览页极光带后深浅不均(花壳),
//    画布(compose 无极光)里的 CanvasToolbar 背景均匀,维持原样不动 ——
const DOCK_SHELL = "flex flex-col items-center gap-1 rounded-xl border border-border canvas-dock-surface p-1.5";
// 弹性 hover:回弹缓动放大,按下微缩,离开自动还原 —— 竖栏横栏(CanvasToolbar)统一手感
const SPRING = "transition-all duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-110 active:scale-95";
// Keep the local dock geometry and neutral resting surface. The only server
// visual we intentionally borrow is BTN_ON's coral selection feedback below.
const BTN = `grid size-10 place-items-center rounded-lg text-foreground hover:bg-accent ${SPRING}`;
// 点击后 = 品牌库选中态色块：深玫红底 #C94E58 + 白图标（与资料库竖栏选中态一致），hover 不变色
const BTN_ON = "bg-[#C94E58] text-white shadow-sm hover:bg-[#C94E58] hover:text-white";

/** 插件风格拼图图标(对齐参考稿:敦实拼图块,上/右/下圆凸起+左侧圆凹槽,lucide 的 Puzzle 太斜不用) */
function EdgePuzzleIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 7h3a1 1 0 0 0 1-1V5a2 2 0 0 1 4 0v1a1 1 0 0 0 1 1h3a1 1 0 0 1 1 1v3a1 1 0 0 0 1 1h1a2 2 0 0 1 0 4h-1a1 1 0 0 0-1 1v3a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1v-1a2 2 0 0 0-4 0v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a2 2 0 0 0 0-4H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z" />
    </svg>
  );
}
const FLYOUT = "absolute left-[calc(100%+10px)] top-0 z-10 min-w-[184px] rounded-lg border border-border bg-popover p-1.5 text-popover-foreground shadow-lg";
const ITEM = "flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-[13px] transition-colors hover:bg-accent";
const ITEM_SUB = "flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 pl-7 text-left text-[12.5px] text-muted-foreground transition-colors hover:bg-accent";

const QUICK_UPLOAD_ITEMS = [
  { id: "media", label: "上传本地素材", hint: "视频" },
  { id: "script", label: "上传脚本", hint: "TXT / Markdown / DOCX" },
  { id: "asset", label: "上传资产", hint: "视频" },
] as const;

type QuickUploadItemId = (typeof QUICK_UPLOAD_ITEMS)[number]["id"];

interface QuickUploadMenuProps {
  open: boolean;
  mediaLabel?: string;
  onOpenChange: (open: boolean) => void;
  onUploadMedia: () => void;
  onUploadScript: () => void;
  onUploadAsset: () => void;
}

/**
 * 自动剪辑工作台的上传入口。
 *
 * 三种上传动作共用一个父菜单，避免窄屏 Dock 被四颗同级图标挤满；菜单
 * 同时提供原生 button、menu/menuitem 语义和键盘循环焦点，鼠标与键盘路径
 * 使用完全相同的回调。剪辑中心的“上传资产”同样接收视频，不再复用图片资产入口。
 */
export function QuickUploadMenu({ open, mediaLabel, onOpenChange, onUploadMedia, onUploadScript, onUploadAsset }: QuickUploadMenuProps) {
  const generatedId = useId();
  const menuId = `canvas-upload-menu-${generatedId}`;
  const triggerId = `${menuId}-trigger`;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const wasOpenRef = useRef(false);
  const restoreFocusRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const closeMenu = (restoreFocus = true) => {
    restoreFocusRef.current = restoreFocus;
    onOpenChange(false);
    if (restoreFocus) triggerRef.current?.focus();
  };

  const openMenuAt = (index: number) => {
    // A prior Tab close intentionally suppresses focus restoration. Reset
    // that one-close policy whenever a fresh menu session opens.
    restoreFocusRef.current = false;
    setActiveIndex(index);
    onOpenChange(true);
  };

  useEffect(() => {
    if (!open) {
      // The parent also closes this menu for an outside click. Restore focus
      // there as well, while allowing Tab to leave the menu naturally.
      if (wasOpenRef.current && restoreFocusRef.current) triggerRef.current?.focus();
      wasOpenRef.current = false;
      return;
    }
    wasOpenRef.current = true;
    itemRefs.current[activeIndex]?.focus();
  }, [activeIndex, open]);

  const runUpload = (id: QuickUploadItemId) => {
    closeMenu();
    if (id === "media") onUploadMedia();
    if (id === "script") onUploadScript();
    if (id === "asset") onUploadAsset();
  };

  const onTriggerKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      openMenuAt(0);
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      openMenuAt(QUICK_UPLOAD_ITEMS.length - 1);
      return;
    }
    if (isEnterKey(event) || event.key === " ") {
      event.preventDefault();
      if (open) closeMenu(false);
      else openMenuAt(0);
      return;
    }
    if (event.key === "Escape" && open) {
      event.preventDefault();
      closeMenu();
    }
  };

  const onMenuKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const lastIndex = QUICK_UPLOAD_ITEMS.length - 1;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const delta = event.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((index) => (index + delta + QUICK_UPLOAD_ITEMS.length) % QUICK_UPLOAD_ITEMS.length);
      return;
    }
    if (event.key === "Home") {
      event.preventDefault();
      setActiveIndex(0);
      return;
    }
    if (event.key === "End") {
      event.preventDefault();
      setActiveIndex(lastIndex);
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      closeMenu();
      return;
    }
    if (event.key === "Tab") {
      // 让浏览器继续执行 Tab 的离开动作，但不要让菜单留在视觉上打开。
      // Do not restore focus to the trigger in the closing effect; doing so
      // would steal the browser's natural Tab destination and trap keyboard
      // users on this menu.
      restoreFocusRef.current = false;
      onOpenChange(false);
      return;
    }
    if (isEnterKey(event) || event.key === " ") {
      event.preventDefault();
      itemRefs.current[activeIndex]?.click();
    }
  };

  return (
    <div className="relative">
      {/* The editing dock uses the same active feedback as the canvas dock.
          An opened menu is an explicit selection and therefore uses the coral
          active state; the resting button keeps the local neutral treatment. */}
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        title="上传"
        aria-label="上传"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        data-testid="canvas-upload-menu-trigger"
        onClick={() => (open ? closeMenu(false) : openMenuAt(0))}
        onKeyDown={onTriggerKeyDown}
        className={cn(BTN, open && BTN_ON, "relative")}
      >
        <Upload className="size-5" />
        <ChevronRight aria-hidden="true" className="absolute bottom-1 right-1 size-2.5" />
      </button>
      {open && (
        <div id={menuId} role="menu" aria-labelledby={triggerId} data-testid="canvas-upload-menu" className={cn(FLYOUT, "editing-dock-flyout")} onMouseDown={(event) => event.stopPropagation()} onKeyDown={onMenuKeyDown}>
          {QUICK_UPLOAD_ITEMS.map((item, index) => {
            const Icon = item.id === "media" ? Upload : item.id === "script" ? FileUp : Video;
            return (
              <button
                key={item.id}
                ref={(element) => {
                  itemRefs.current[index] = element;
                }}
                type="button"
                role="menuitem"
                tabIndex={activeIndex === index ? 0 : -1}
                data-upload-kind={item.id}
                aria-label={`${item.label}（${item.hint}）`}
                className={cn(ITEM, "justify-start")}
                onFocus={() => setActiveIndex(index)}
                onClick={() => runUpload(item.id)}
              >
                <Icon aria-hidden="true" className="size-4 text-muted-foreground" />
                <span className="flex min-w-0 flex-col">
                  <span>{item.id === "media" && mediaLabel ? mediaLabel : item.label}</span>
                  <span className="text-[11px] text-muted-foreground">{item.hint}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

type TemplateLibraryMenuProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectTemplate: (template: string, skillId?: string) => void;
};

/**
 * The Dock has its own template library. It must not toggle the chat
 * composer's popover: that popover is scoped to the right-hand conversation.
 * The parent section stays visible while a child is selected, so users can
 * 在不丢失当前上下文的情况下切换已支持的剪辑技能。
 */
function TemplateLibraryMenu({ open, onOpenChange, onSelectTemplate }: TemplateLibraryMenuProps) {
  const [section, setSection] = useState<"skills" | null>(null);
  const openingDialog = useRef(false);
  const [skills, setSkills] = useState<Array<{ id: string; name: string; description?: string; prompt?: string; source?: { license?: string } }>>([]);
  const [loadFailed, setLoadFailed] = useState(false);
  useEffect(() => {
    if (!open || skills.length) return;
    let cancelled = false;
    fetch("/api/skills?category=video_editing")
      .then(async (response) => {
        const payload = await response.json().catch(() => ({})) as { skills?: Array<{ id: string; name: string; description?: string; prompt?: string; source?: { license?: string } }> };
        if (!response.ok) throw new Error("editing skills unavailable");
        if (!cancelled) setSkills((Array.isArray(payload.skills) ? payload.skills : []).filter((skill) => (SUPPORTED_EDITING_SKILL_IDS as readonly string[]).includes(skill.id)));
      })
      .catch(() => { if (!cancelled) setLoadFailed(true); });
    return () => { cancelled = true; };
  }, [open, skills.length]);
  const choose = (skill: { id: string; prompt?: string }) => {
    openingDialog.current = skill.id === BATCH_CUT_SKILL_ID || Boolean(studioVideoSkillMode(skill.id));
    onSelectTemplate(skill.prompt || "", skill.id);
    onOpenChange(false);
    setSection(null);
  };
  return <Popover open={open} onOpenChange={(nextOpen) => {
    if (nextOpen) setSection(null);
    onOpenChange(nextOpen);
  }}>
    <PopoverTrigger asChild>
    <button type="button" title="剪辑技能" aria-label="剪辑技能" aria-haspopup="menu" className={cn(BTN, open && BTN_ON)}>
      <Sparkles className="size-5" />
      <ChevronRight aria-hidden="true" className="absolute bottom-1 right-1 size-2.5" />
    </button>
    </PopoverTrigger>
    <PopoverContent role="menu" aria-label="剪辑技能目录" data-testid="canvas-template-menu" data-canvas-dock-menu side="right" align="start" sideOffset={10} collisionPadding={12}
      onCloseAutoFocus={(event) => {
        if (openingDialog.current) event.preventDefault();
        openingDialog.current = false;
      }}
      onKeyDown={(event) => {
      if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
        event.preventDefault();
        const items = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'));
        const index = items.indexOf(document.activeElement as HTMLButtonElement);
        items[event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 : (index + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
      }
    }} className="moyag-scroll w-64 max-w-[var(--radix-popover-content-available-width)] max-h-[var(--radix-popover-content-available-height)] overflow-y-auto overscroll-contain rounded-xl p-1.5 motion-reduce:animate-none" onMouseDown={(event) => event.stopPropagation()}>
      <p className="px-2 pb-1 pt-1 text-[10px] font-semibold text-muted-foreground">剪辑技能目录</p>
      <button type="button" role="menuitem" aria-expanded={section === "skills"} className={ITEM} onClick={() => setSection(section === "skills" ? null : "skills")}><Sparkles className="size-4 text-primary" /><span className="flex-1 text-left">视频剪辑技能</span><ChevronRight className={cn("size-3 transition-transform", section === "skills" && "rotate-90")} /></button>
      {section === "skills" ? <div role="group" aria-label="视频剪辑技能" className="ml-3 border-l border-border pl-1">
        {skills.map((skill) => skill.prompt || skill.id === BATCH_CUT_SKILL_ID || studioVideoSkillMode(skill.id) ? <button key={skill.id} type="button" role="menuitem" data-editing-skill={skill.id} className={ITEM_SUB} onClick={() => choose(skill)}><span className="min-w-0 flex-1"><span className="block truncate">{presentEditingSkillName(skill.id, skill.name)}</span>{skill.description ? <span className="mt-0.5 block line-clamp-2 text-[10px]">{presentEditingSkillDescription(skill.id, skill.description)}</span> : null}</span></button> : null)}
        {!skills.length && !loadFailed ? <p className="px-2.5 py-2 text-[10px] text-muted-foreground">正在读取技能库…</p> : null}
        {loadFailed ? <p className="px-2.5 py-2 text-[10px] text-red-600">技能库暂时不可用</p> : null}
      </div> : null}
    </PopoverContent>
  </Popover>;
}

export function CanvasDock({ onNavigate, inCanvas = true, quietAccent = false, onUploadMedia, quickUploadMediaLabel, onSelectTemplate, onUploadScript, onUploadAsset, peekKey }: CanvasDockProps) {
  // 本 Dock 不只在画布上:app-shell 让它出现在项目库/个人中心,自动剪辑工作台里还自挂了一份。
  // 写死画布说明书会让项目库点 ❓ 弹出《无限画布 · 使用说明》,里面的「重看本页引导」还会去
  // 重启一个那页根本没挂的画布引导 —— 两本说明书也就永远显示不出来了。
  const helpView = useMoyag((s) => s.view);
  const manual = getManual(inCanvas ? "canvas" : helpView) ?? getManual("canvas")!;
  const [openMenu, setOpenMenu] = useState<"new" | "library" | "upload" | "template" | null>(null);
  const [manualOpen, setManualOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  // ② 的常亮态:创意库面板挂载/卸载时广播,这里只听不猜(面板可被 X/Esc 关掉,Dock 自己记不准)
  const [scriptsOpen, setScriptsOpen] = useState(false);
  useEffect(() => {
    const onState = (e: Event) => setScriptsOpen(Boolean((e as CustomEvent).detail?.open));
    window.addEventListener("moyag:creative-panel-state", onState);
    return () => window.removeEventListener("moyag:creative-panel-state", onState);
  }, []);
  // ③ 的常亮态:资料库/品牌库面板(都从③进)任一开着即亮,同款广播模式
  const [libraryPanelOpen, setLibraryPanelOpen] = useState(false);
  const [brandPanelOpen, setBrandPanelOpen] = useState(false);
  const [productPanelOpen, setProductPanelOpen] = useState(false);
  useEffect(() => {
    const onLib = (e: Event) => setLibraryPanelOpen(Boolean((e as CustomEvent).detail?.open));
    const onBrand = (e: Event) => setBrandPanelOpen(Boolean((e as CustomEvent).detail?.open));
    const onProduct = (e: Event) => setProductPanelOpen(Boolean((e as CustomEvent).detail?.open));
    window.addEventListener("moyag:library-panel-state", onLib);
    window.addEventListener("moyag:brand-panel-state", onBrand);
    window.addEventListener("moyag:product-panel-state", onProduct);
    return () => {
      window.removeEventListener("moyag:library-panel-state", onLib);
      window.removeEventListener("moyag:brand-panel-state", onBrand);
      window.removeEventListener("moyag:product-panel-state", onProduct);
    };
  }, []);

  // 边缘唤出(仅浏览页):钉住条件必须覆盖所有「本栏正被使用」的形态 —— 飞出菜单开着时鼠标
  // 一定会右移出 hideAt,不钉就等于栏在人手底下缩回去、菜单成孤儿;说明书弹窗同理(它是 portal,
  // 关掉要回到栏上)。少钉一样就是一个只在那条路径上才复现的怪 bug。
  // 焦点在栏内也算「正在使用」:少了这条,键盘用户 Tab 进来后随便一次鼠标晃动
  // (clientX > hideAt)就把栏连同他脚下的焦点一起拔掉,焦点掉回 body。
  const [focusWithin, setFocusWithin] = useState(false);
  // 新手引导正指着本栏时不许收起:它的聚光靠 bounding rect 打洞,栏一藏锚点就落空(见 chrome-pin.ts)
  const chromePinned = useChromePinned();
  const { revealed: edgeRevealed, reveal } = useEdgeReveal({
    enabled: true,
    pinned: openMenu !== null || manualOpen || focusWithin || chromePinned,
    peekKey,
  });

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(t);
  }, [toast]);

  // 点空白处收起飞出菜单
  useEffect(() => {
    if (!openMenu) return;
    const onDocClick = (e: MouseEvent) => {
      if (!(e.target as HTMLElement)?.closest?.("[data-canvas-dock], [data-canvas-dock-menu]")) {
        setOpenMenu(null);
      }
    };
    window.addEventListener("mousedown", onDocClick);
    return () => window.removeEventListener("mousedown", onDocClick);
  }, [openMenu]);

  const nav = (view: ViewKey, label: string) => {
    setOpenMenu(null);
    setToast(`前往${label}…`);
    onNavigate(view);
  };
  // 资料库:先指定要落地的分区(品牌库/上传资料),再导航到 resources 统一视图
  const navResources = (tab: "brands" | "materials", label: string) => {
    setResourcesInitialTab(tab);
    nav("resources", label);
  };
  // 画布专属动作的统一出口:画布内直接派发事件;非画布页记意图进画布,挂载后自动执行(canvas-intent)
  const canvasAction = (intent: CanvasIntent, event: string, label: string) => {
    if (inCanvas) {
      setOpenMenu(null);
      window.dispatchEvent(new CustomEvent(event));
    } else {
      setCanvasInitialIntent(intent);
      nav("canvas", label);
    }
  };

  // 四个挂载点统一走边缘唤出,不再有「手动收起」这条分支。
  // 把手身上的 data-canvas-dock-toggle(引导第 4 张卡的兜底锚点)由 DockHandle 带,
  // 并且有断言看着:变异删掉它 edge-dock.test 会红。
  const hidden = !edgeRevealed;
  const quickActions = quietAccent && Boolean(onUploadMedia && onSelectTemplate && onUploadScript && onUploadAsset);

  return (
    <>
      {/* 未现身时露出把手,悬停即唤出 */}
      {hidden && <DockHandle onReveal={reveal} revealOnHover label="展开工具栏" />}
      {/* 悬浮胶囊(垂直居中,吃掉的可视面积最小)+ 边缘唤出:平时平移出屏,鼠标贴左沿才滑回来
          —— 页面因此不必为它永久空出一条竖带,现身时它压在内容上。
          ⚠️藏是**平移**不是卸载:卸载会让 data-canvas-dock 引导锚点消失、让键盘用户
          再也 Tab 不到这五个按钮 —— 顶栏就是这么做的(见 app-shell 的 -translate-y-full),照抄它。 */}
      <div
        data-canvas-dock
        onFocusCapture={() => setFocusWithin(true)}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusWithin(false);
        }}
        className={cn(
          "absolute left-4 top-1/2 z-40 -translate-y-1/2 transition-transform duration-200 ease-out",
          hidden && "pointer-events-none -translate-x-[calc(100%+2rem)]"
        )}
      >
        <MotionControlGroup enabled={quickActions} data-editing-controls={quickActions || undefined} className={cn("relative", DOCK_SHELL)}>
          {quickActions ? (
            <>
              <QuickUploadMenu
                open={openMenu === "upload"}
                mediaLabel={quickUploadMediaLabel}
                onOpenChange={(open) => setOpenMenu(open ? "upload" : null)}
                onUploadMedia={onUploadMedia!}
                onUploadScript={onUploadScript!}
                onUploadAsset={onUploadAsset!}
              />
              <TemplateLibraryMenu open={openMenu === "template"} onOpenChange={(open) => setOpenMenu(open ? "template" : null)} onSelectTemplate={onSelectTemplate!} />
            </>
          ) : (
            <>
          {/* ① 新建 */}
          <div className="relative">
            <button
              type="button"
              title="新建"
              aria-label="新建画布或对话"
              onClick={() => setOpenMenu(openMenu === "new" ? null : "new")}
              className={cn(BTN, openMenu === "new" && BTN_ON)}
            >
              <Plus className="size-5" />
            </button>
            {openMenu === "new" && (
              <div className={FLYOUT}>
                <button
                  type="button"
                  className={ITEM}
                  onClick={() => canvasAction("new-canvas", "moyag:canvas-new-canvas", "画布·新建")}
                >
                  <FilePlus2 className="size-4 text-muted-foreground" /> 新建画布
                </button>
                <button
                  type="button"
                  className={ITEM}
                  onClick={() => canvasAction("new-conversation", "moyag:canvas-new-conversation", "画布·AI 对话")}
                >
                  <MessageSquarePlus className="size-4 text-muted-foreground" /> 新建 AI 对话框
                </button>
              </div>
            )}
          </div>

          {/* ② 创意库:脚本+灵感(面板开关由 CanvasView 监听同名事件持有) */}
          <button
            type="button"
            title="创意库(创意脚本 · 灵感库)"
            aria-label="创意库"
            onClick={() => canvasAction("open-scripts", "moyag:canvas-open-scripts", "画布·创意库")}
            className={cn(BTN, scriptsOpen && BTN_ON)}
          >
            <EdgePuzzleIcon className="size-5" />
          </button>

          {/* ③ 资产库 / 资料库 */}
          <div className="relative">
            <button
              type="button"
              title="资产库 / 资料库"
              aria-label="资产库与资料库"
              onClick={() => setOpenMenu(openMenu === "library" ? null : "library")}
              className={cn(BTN, (openMenu === "library" || libraryPanelOpen || brandPanelOpen || productPanelOpen) && BTN_ON)}
            >
              <FolderOpen className="size-5" />
            </button>
            {openMenu === "library" && (
              <div className={FLYOUT}>
                <button type="button" className={ITEM} onClick={() => canvasAction("open-assets", "moyag:canvas-open-assets", "画布·资产库")}>
                  <FolderKanban className="size-4 text-muted-foreground" /> 资产库
                </button>
                {/* 资料库:不再跳资料库 hub,在画布上展开刚好盖满画布的资料库面板(画布内唯一入口,
                    右侧栏只留 AI 对话);再点一次/X/Esc 关闭。非画布页=记意图 → 进画布 → 自动展开。 */}
                <button type="button" className={ITEM} onClick={() => canvasAction("open-library", "moyag:canvas-open-library", "画布·资料库")}>
                  <Library className="size-4 text-muted-foreground" /> 资料库
                </button>
                {/* 品牌库:不再跳去资料库 hub 整页,而是在画布内就地展开品牌面板(资产可直接加入画布)。
                    非画布页点它=记意图 → 进画布 → 自动展开(canvasAction 同 ②创意库)。 */}
                <button type="button" className={ITEM_SUB} onClick={() => canvasAction("open-brands", "moyag:canvas-open-brands", "画布·品牌库")}>
                  <Palette className="size-4 text-muted-foreground" /> 品牌库
                </button>
                {/* 产品库:与品牌库同层同款 —— 品牌管调性,产品管主体。面板里可把官方实拍图 /
                    型号规格 / 产品特点直接落进画布,并把本项目绑到某个产品上(绑了 AI 才知道真规格)。 */}
                <button type="button" className={ITEM_SUB} onClick={() => canvasAction("open-products", "moyag:canvas-open-products", "画布·产品库")}>
                  <Package className="size-4 text-muted-foreground" /> 产品库
                </button>
                <button type="button" className={ITEM_SUB} onClick={() => navResources("materials", "上传的生产资料")}>
                  <Upload className="size-4 text-muted-foreground" /> 上传的生产资料
                </button>
              </div>
            )}
          </div>

          {/* ④ 分享给同事:CanvasView 监听此事件 → 打开分享弹窗(它知道当前画布 id) */}
          <button
            type="button"
            title="分享给同事"
            aria-label="分享给同事"
            onClick={() => canvasAction("share", "moyag:canvas-share", "画布·分享")}
            className={BTN}
          >
            <Share2 className="size-5" />
          </button>

            </>
          )}

          {/* ⑤ 使用说明书 */}
          <button
            type="button"
            title="使用说明书"
            aria-label="使用说明书"
            onClick={() => setManualOpen(true)}
            className={cn(BTN, manualOpen && BTN_ON)}
          >
            <HelpCircle className="size-5" />
          </button>

          {/* 原⑥「隐藏工具栏」已撤:本栏现在 95% 时间本来就是收起的,再放一颗「隐藏」既无事可做,
              又让人以为存在两种收起态。要它让开就把鼠标挪离左沿,要它回来就贴回去。 */}
        </MotionControlGroup>

        {/* 轻提示(占位功能反馈) */}
        {toast && (
          <div className="pointer-events-none absolute left-[calc(100%+12px)] top-1/2 -translate-y-1/2 whitespace-nowrap rounded-lg border border-border bg-popover px-3 py-1.5 text-xs text-popover-foreground shadow-lg">
            {toast}
          </div>
        )}
      </div>

      {manualOpen && typeof document !== "undefined" && createPortal(<HelpModal manual={manual} guidedEntry={inCanvas && manual.guidedEntry} onClose={() => setManualOpen(false)} />, document.body)}
    </>
  );
}
