/**
 * First-run tours for the non-canvas pages: pure data plus a registry.
 *
 * Copy rules, learned the hard way when the canvas tour shipped: every line here is written
 * against what this app actually does, never translated from a competitor's screenshot —
 * two of three cards in that reference deck described features we do not have. If you
 * change behaviour, change the copy in the same commit and bump that surface's version so
 * existing users see it once more.
 *
 * The canvas is deliberately absent: it has its own gate (it must yield to the blocking
 * AI-label dialog) and lives in components/moyag/canvas/CanvasTour.
 */

import type { TourStep } from "@/lib/canvas/tour-steps";
import { HOME_TOUR_KEY } from "@/lib/tour/first-run";
import { VIDEO_WORKSPACE_MODES } from "@/components/moyag/views/modern/video-workspace-mode";

export interface TourSurface {
  /** Matches the ViewKey it belongs to. */
  id: string;
  storageKey: string;
  /** Bump when the content materially changes. */
  version: string;
  restartEvent: string;
  ariaLabel: string;
  steps: TourStep[];
}

/** Single source for the event name, so the help modal and the overlay cannot drift apart. */
export function restartEventFor(id: string): string {
  return `moyag:tour-restart:${id}`;
}

/**
 * Only true on pointer:fine devices; app-shell keeps the nav in flow everywhere else.
 * Declared above HOME_STEPS on purpose — a const referenced by a module-level array has to
 * be initialised first, or the import throws on the temporal dead zone.
 */
export const AUTO_HIDE_BULLET = "这条导航待会儿会自动收起来，把鼠标移到屏幕最上沿就能叫它回来";

const HOME_STEPS: TourStep[] = [
  {
    id: "hero",
    anchor: "[data-home-hero]",
    title: "一句话就能开始",
    bullets: [
      "把产品说清楚，比如「保温杯，主打通勤，冷淡风」",
      "点「生成」会直接建一个项目并进入无限画布",
      "导航都在顶栏；想直接开画布，点顶栏的「无限画布」",
    ],
    placement: "bottom",
  },
  {
    id: "nav",
    anchor: "[data-top-nav]",
    title: "六个页面各管一件事",
    bullets: [
      "项目库＝你所有的项目；资料库＝品牌和素材；无限画布＝对话出图；剪辑中心＝做视频；3D入口＝产品图变 3D",
      "积分和账号收进了右上角头像（个人中心）",
      AUTO_HIDE_BULLET,
    ],
    placement: "bottom",
  },
];

/**
 * The home steps, minus claims that are false on the device in front of the user.
 * The repo already guards this class of drift for the canvas gesture copy — teaching a
 * mouse gesture to a touch user is the same bug.
 */
export function homeSteps(autoHideNav: boolean): TourStep[] {
  if (autoHideNav) return HOME_STEPS;
  return HOME_STEPS.map((step) =>
    step.id === "nav" ? { ...step, bullets: step.bullets.filter((b) => b !== AUTO_HIDE_BULLET) } : step
  );
}

const PROJECTS_STEPS: TourStep[] = [
  {
    id: "new-project",
    anchor: "[data-new-project]",
    title: "从这里开一个新项目",
    bullets: [
      "无限画布：跟 AI 对话出图，最常用的一个",
      "剪辑中心：把素材做成视频",
      "3D入口：一张产品图生成 3D 模型",
    ],
    placement: "bottom",
  },
  {
    id: "dock",
    anchor: "[data-canvas-dock]",
    fallbackAnchor: "[data-canvas-dock-toggle]",
    title: "这条竖栏跟着你走",
    bullets: ["🧩 创意库、📁 资料库都能从这儿直接进画布", "❓ 是使用说明书，随时能重看引导"],
    placement: "right",
  },
];

const RESOURCES_STEPS: TourStep[] = [
  {
    id: "rail",
    anchor: "[data-resources-rail]",
    title: "资料库的五个分区",
    bullets: [
      "品牌库：你的品牌配色、字体、logo",
      "产品库：产品目录、型号参数与确认过的卖点",
      "上传资料：公司 PPT / PDF，AI 和同事都能参考",
      "灵感库：现成的风格画廊；共享给我：同事分享过来的画布",
    ],
    placement: "right",
  },
  {
    id: "brand-value",
    anchor: null,
    title: "先把品牌库填上，后面省事",
    bullets: [
      "建好品牌之后，画布里出图和写文案会自动按你的品牌来",
      "不用每次在对话里重复交代配色和调性",
      "在画布右侧能看到「品牌 · 名字」的标记，也能单独关掉",
    ],
    placement: "center",
  },
];

const [AUTO_MODE, MANUAL_MODE] = VIDEO_WORKSPACE_MODES;

/** Labels come from the same constant both tab rails render from, so copy cannot drift. */
const VIDEO_STUDIO_STEPS: TourStep[] = [
  {
    id: "modes",
    anchor: "[data-video-mode-tabs]",
    title: "先选一种剪辑方式",
    bullets: [
      `${AUTO_MODE.label}：${AUTO_MODE.caption}，按剪辑要求自动规划并生成`,
      `${MANUAL_MODE.label}：${MANUAL_MODE.caption}，从当前项目素材库取片段再调整`,
      "两种方式共用当前项目，随时切换不会新建项目",
    ],
    placement: "bottom",
  },
  {
    id: "project",
    anchor: "[data-video-project-switcher]",
    title: "自动和手动都在同一个项目里",
    bullets: ["当前项目统一收纳素材、剪辑任务和成片", "切换这里的项目，就会切换整套剪辑素材上下文"],
    placement: "bottom",
  },
];

const AUTOMATIC_VIDEO_STEPS: TourStep[] = [
  {
    id: "upload",
    anchor: "[data-auto-video-tour-upload]",
    title: "先上传要剪的视频",
    bullets: ["空项目点击中央「上传视频」，也可以直接把视频拖入画布", "已有素材时，可从右下角「上传素材」继续添加视频"],
    placement: "left",
  },
  {
    id: "describe",
    anchor: "[data-auto-video-tour-composer]",
    title: "告诉 AI 你想怎么剪",
    bullets: ["写清目标时长、要保留的内容和要删掉的部分", "例如：剪成 30 秒，保留完整动作和结尾，去掉等待", "输入 @ 可以引用素材；剪辑方式可以先保持自动选择"],
    placement: "left",
  },
  {
    id: "progress",
    anchor: "[data-auto-video-tour-status]",
    title: "发送要求，等待剪辑结果",
    bullets: ["发送后，这里会显示简短状态；无需查看内部执行过程", "需要补充信息或确认时，会在对话中提示你；处理期间也可以停止剪辑"],
    placement: "left",
  },
  {
    id: "review",
    anchor: "[data-auto-video-tour-output]",
    fallbackAnchor: "[data-auto-video-tour-status]",
    title: "查看成片，再继续修改",
    bullets: ["成片可播放时，这里会出现「定位成片」，点击后在画布里预览", "还想修改的话，可以在对话中说明要改的地方，或切换到「手动剪辑」"],
    placement: "left",
  },
];

const MODEL3D_STEPS: TourStep[] = [
  {
    id: "create",
    anchor: "[data-model3d-create]",
    title: "先判输入，再选对建模链路",
    bullets: [
      "「智能识别」：文字、图片或 3D 文件先判型，再进入对应链路",
      "文字描述走参数化 CAD：可改尺寸并导出 STEP",
      "图片走图生 3D，已有 GLB / FBX / OBJ / STL 走上传转换",
    ],
    placement: "right",
  },
];

export const TOUR_SURFACES: Record<string, TourSurface> = {
  home: {
    id: "home",
    storageKey: HOME_TOUR_KEY,
    version: "2",
    restartEvent: restartEventFor("home"),
    ariaLabel: "首页新手引导",
    steps: HOME_STEPS,
  },
  projects: {
    id: "projects",
    storageKey: "moyag:projects-tour",
    version: "1",
    restartEvent: restartEventFor("projects"),
    ariaLabel: "项目库新手引导",
    steps: PROJECTS_STEPS,
  },
  resources: {
    id: "resources",
    storageKey: "moyag:resources-tour",
    version: "1",
    restartEvent: restartEventFor("resources"),
    ariaLabel: "资料库新手引导",
    steps: RESOURCES_STEPS,
  },
  "video-studio": {
    id: "video-studio",
    storageKey: "moyag:video-studio-tour",
    version: "2",
    restartEvent: restartEventFor("video-studio"),
    ariaLabel: "剪辑中心新手引导",
    steps: VIDEO_STUDIO_STEPS,
  },
  "video-studio-automatic": {
    id: "video-studio-automatic",
    storageKey: "moyag:video-studio-automatic-tour",
    version: "1",
    restartEvent: restartEventFor("video-studio-automatic"),
    ariaLabel: "自动剪辑新手引导",
    steps: AUTOMATIC_VIDEO_STEPS,
  },
  model3d: {
    id: "model3d",
    storageKey: "moyag:model3d-tour",
    version: "1",
    restartEvent: restartEventFor("model3d"),
    ariaLabel: "3D入口新手引导",
    steps: MODEL3D_STEPS,
  },
};

export function getTourSurface(view: string): TourSurface | null {
  return TOUR_SURFACES[view] ?? null;
}
