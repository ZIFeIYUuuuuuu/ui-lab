import { qualityNotes } from "../quality/notes.ts";
import type { Knowledge } from "../schemas/index.ts";

type RevisionFields = "sourceReferences" | "contentHash" | "version" | "review";
type Entry<T> = T extends Knowledge ? Omit<T, RevisionFields> : never;
export type KnowledgeEntry = Entry<Knowledge>;
export type EvidenceCheck = {
  articleId: string;
  sectionId: string;
  contains: RegExp[];
  verification?: "public-index" | "publisher-demo";
};

const practice = "ORIGINAL_PRACTICE";
const derived = "PRINCIPLE_DERIVED";

const coreRules: Array<{ evidence: EvidenceCheck[]; entry: KnowledgeEntry }> = [
  {
    evidence: [
      { articleId: "refactoring-ui/7-practical-tips", sectionId: "hierarchy", contains: [/color and weight/iu], verification: "public-index" },
      { articleId: "refactoring-ui/7-practical-tips", sectionId: "actions", contains: [/button.*background/iu], verification: "public-index" },
    ],
    entry: {
      id: "principle/action-hierarchy", kind: "principle", name: "操作的视觉层级", evidenceLevel: practice,
      componentTypes: ["button"], relatedComponents: ["button"],
      description: "用字重、对比和填充强度表现主次操作。",
      rationale: "将最强视觉权重留给当前任务的主要动作，帮助用户更快找到下一步。",
      applicableScenarios: ["工具栏中的主次操作", "确认对话框的操作区"],
      unsuitableScenarios: ["各选项同等重要且无需推荐其中之一"],
    },
  },
  {
    evidence: [{ articleId: "wxad/functional-motion", sectionId: "价值一：服务功能", contains: [/动效/u, /连接/u] }],
    entry: {
      id: "principle/functional-motion", kind: "principle", name: "动效服务任务", evidenceLevel: practice,
      componentTypes: ["dialog", "drawer"], relatedComponents: ["dialog", "drawer"],
      description: "用过渡表达任务中状态和步骤之间的联系。",
      rationale: "让视觉变化把注意力引向下一步，保留用户对当前状态的理解。",
      applicableScenarios: ["前后步骤属于同一任务", "弹层出现时需要交代界面变化"],
      unsuitableScenarios: ["重复操作中只增加等待的装饰动画"],
    },
  },
  {
    evidence: [{ articleId: "emil/you-dont-need-animations", sectionId: "frequency-of-use", contains: [/Raycast/iu, /no animation/iu] }],
    entry: {
      id: "principle/frequent-actions", kind: "principle", name: "高频入口减少过渡", evidenceLevel: practice,
      componentTypes: ["dialog", "button"], relatedComponents: ["dialog", "button"],
      description: "高频打开的界面可以即时呈现，避免重复播放进入动效。",
      rationale: "单次可接受的时长在每天重复触发时也会累积摩擦。",
      applicableScenarios: ["快捷搜索", "经常反复打开的工作台控件"],
      unsuitableScenarios: ["状态变化缺少其他明确提示的操作"],
    },
  },
  {
    evidence: [{ articleId: "wxad/facing-agents-and-designers", sectionId: "设计语言的维护",
      contains: [/Theme Builder/u, /CSS Variables/u, /组件变体/u] }],
    entry: {
      id: "principle/calibrate-design-language", kind: "principle", name: "在真实页面里校准设计语言", evidenceLevel: practice,
      componentTypes: [], relatedComponents: [],
      description: "在真实页面中比较字体、间距、圆角和组件变体等设计语言选项。",
      rationale: "页面上下文让团队观察同一配置对多个组件和真实内容的影响。",
      applicableScenarios: ["已有页面的主题治理", "组件库演进中的设计走查"],
      unsuitableScenarios: ["单个交互问题仍未定位，暂不需要全局配置"],
    },
  },
  {
    evidence: [{ articleId: "wxad/drawer", sectionId: "桌面端-drawer", contains: [/Drawer/u, /不接触屏幕边缘/u] }],
    entry: {
      id: "pattern/floating-drawer", kind: "pattern", name: "悬浮抽屉", evidenceLevel: practice,
      componentTypes: ["drawer"], description: "带屏幕边距和遮罩的抽屉让独立子页面的承载层更清晰。",
      visualCharacteristics: ["面板和窗口边缘保留间隙", "遮罩与面板形成层级"],
      interactionCharacteristics: ["原页面在抽屉后保持上下文"],
      applicableScenarios: ["独立内容", "相对完整的子流程"],
      constraints: ["临时反馈和简单操作优先衡量是否需要独立承载层"],
    },
  },
  {
    evidence: [
      { articleId: "emil/building-a-toast-component", sectionId: "stacking-toasts", contains: [/index/iu, /scale/iu] },
      { articleId: "emil/building-a-toast-component", sectionId: "animations", contains: [/keyframes/iu, /retargeted/iu] },
      { articleId: "emil/building-a-toast-component", sectionId: "swiping", contains: [/momentum/iu, /translateY/u] },
      { articleId: "emil/building-a-toast-component", sectionId: "expanding-toasts", contains: [/preceding toasts/iu, /height/iu] },
      { articleId: "emil/building-a-toast-component", sectionId: "the-big-little-details", contains: [/4 seconds/iu, /document.hidden/u, /pointer capture/iu] },
    ],
    entry: {
      id: "pattern/stacked-toast", kind: "pattern", name: "堆叠 Toast", evidenceLevel: practice,
      componentTypes: ["toast"], description: "用固定通知区域叠放多条反馈，以位置和缩放表达深度。",
      visualCharacteristics: ["按索引偏移纵向位置", "后方通知逐级缩小"],
      interactionCharacteristics: ["CSS transition 可以在位置变化时重定向", "悬停展开时累加前序项高度与间隙", "拖拽期间捕获指针，页面隐藏时暂停计时"],
      applicableScenarios: ["连续操作反馈", "可能同时出现多条通知的页面"],
      constraints: ["需要丰富内容或阻止提交的错误应保留在原任务位置"],
    },
  },
  {
    evidence: [
      { articleId: "wxad/springen", sectionId: "悬浮填充-hoverfill", contains: [/鼠标/u, /共享背景色/u] },
      { articleId: "wxad/springen", sectionId: "共享背景", contains: [/DOM/u, /父元素/u] },
      { articleId: "wxad/springen", sectionId: "作为轻量卡片", contains: [/缩放/u, /卡片/u] },
      { articleId: "wxad/springen", sectionId: "作为轻量输入框", contains: [/表单元素/u] },
      { articleId: "wxad/springen", sectionId: "标签页-tabs", contains: [/indicator/u, /clip-path/u] },
    ],
    entry: {
      id: "interaction/hover-fill", kind: "interaction", name: "HoverFill 悬浮填充", evidenceLevel: practice,
      componentTypes: ["button", "card", "input"],
      trigger: "指针进入可悬停条目，或在共享容器内移到相邻条目。",
      behavior: "指针进入时以轻微缩放和中心偏移回应方向。同一父元素内相邻条目移动共享底色。Tabs 案例移动的是选中指示器和文字裁切层。",
      animation: "平移和缩放，较大的卡片需要更轻的幅度。", timing: null, easing: null,
      implementationTechniques: [], accessibility: ["底色为增强效果。保留键盘焦点和触屏路径。"],
      performanceConstraints: ["把连续更新限制在背景层，避免重排内容。"],
    },
  },
  {
    evidence: [
      { articleId: "emil/building-a-drawer-component", sectionId: "scrolling", contains: [/shouldDrag/u, /100ms/u] },
      { articleId: "emil/building-a-drawer-component", sectionId: "snap-points", contains: [/momentum/iu, /closest/iu] },
      { articleId: "emil/building-a-drawer-component", sectionId: "background-animation", contains: [/scaleBackground/u, /drag progress/iu] },
      { articleId: "emil/building-a-drawer-component", sectionId: "drag-gesture", contains: [/translateY/u, /CSS variable/iu, /flick/iu] },
      { articleId: "emil/building-a-drawer-component", sectionId: "inputs", contains: [/visualViewport/u, /keyboard/iu] },
      { articleId: "wxad/drawer", sectionId: "滑动交互", contains: [/加速度方向/u, /snap points/u] },
      { articleId: "wxad/drawer", sectionId: "连接", contains: [/高度变化/u, /左右位移/u] },
    ],
    entry: {
      id: "interaction/drawer-dismiss", kind: "interaction", name: "抽屉滚动与拖拽仲裁", evidenceLevel: practice,
      componentTypes: ["drawer"],
      trigger: "用户在可滚动抽屉中向下拖动。",
      behavior: "Vaul 先让内容滚动，到顶后短暂阻止拖动，避免惯性意外关层。可选停靠点和快速甩动决定释放去向。设计垂点另外从越界和释放方向理解拖动分支。",
      animation: null, timing: null, easing: null,
      implementationTechniques: ["technique/direct-drawer-transform"],
      accessibility: ["提供可聚焦的关闭按钮和键盘关闭路径。"],
      performanceConstraints: ["长列表与高速度滚动时复验拖拽交接。"],
    },
  },
  {
    evidence: [{ articleId: "wxad/spross", sectionId: "点击来源放大", contains: [/点击位置/u, /0\.8/u] }],
    entry: {
      id: "interaction/dialog-click-origin", kind: "interaction", name: "从触发位置展开对话框", evidenceLevel: practice,
      componentTypes: ["dialog"],
      trigger: "用户激活会打开对话框的入口。",
      behavior: "对话框从触发点方向出现，文章演示的初始缩放为 0.8。",
      animation: "小幅缩放", timing: null, easing: null, implementationTechniques: [],
      accessibility: ["键盘触发可以从控件几何中心推导起点。减弱动效模式可直接显示对话框。"],
      performanceConstraints: ["避免在每帧反复测量布局。"],
    },
  },
  {
    evidence: [{ articleId: "codrops/button-hover-animations", sectionId: "hover-fill-demo",
      contains: [/\.button--pan:hover::before/u, /translate3d/u], verification: "publisher-demo" }],
    entry: {
      id: "interaction/css-hover-fill", kind: "interaction", name: "CSS 伪元素悬停过渡", evidenceLevel: practice,
      componentTypes: ["button"],
      trigger: "指针悬停按钮。",
      behavior: "伪元素填充层向上移开，按钮文本与变化中的背景保持区分。",
      animation: "transform 平移", timing: "300 ms，Demo 参数", easing: "cubic-bezier(0.7, 0, 0.2, 1)",
      implementationTechniques: [], accessibility: ["交付时为键盘焦点和普通触屏保留同等可用的状态。"],
      performanceConstraints: ["限制动效在伪元素范围内。"],
    },
  },
  {
    evidence: [{ articleId: "emil/building-a-drawer-component", sectionId: "anatomy", contains: [/Radix/u, /focus management/iu] }],
    entry: {
      id: "technique/dialog-primitive-focus", kind: "technique", name: "用 Dialog Primitive 管理焦点", evidenceLevel: practice,
      componentTypes: ["dialog", "drawer"], technology: "React / Radix Dialog",
      description: "抽屉可复用 Radix Dialog 的打开、内容、遮罩和焦点生命周期，再提供抽屉布局。",
      codeReference: "https://emilkowal.ski/ui/building-a-drawer-component#anatomy",
      dependencies: ["Radix Dialog"], limitations: ["抽屉专属的手势与滚动边界需要单独实现。"],
    },
  },
  {
    evidence: [{ articleId: "emil/building-a-drawer-component", sectionId: "drag-gesture", contains: [/translateY/u, /CSS variable/iu] }],
    entry: {
      id: "technique/direct-drawer-transform", kind: "technique", name: "拖拽时直接更新抽屉 transform", evidenceLevel: practice,
      componentTypes: ["drawer"], technology: "DOM style / CSS transform",
      description: "页面内容较多时，在被拖拽的容器上直接更新位移以减少变量继承引起的样式计算。",
      codeReference: "https://emilkowal.ski/ui/building-a-drawer-component#drag-gesture",
      dependencies: [], limitations: ["验证目标设备帧率，并在手势结束时清理内联样式。"],
    },
  },
  {
    evidence: [{ articleId: "codrops/button-hover-animations", sectionId: "clip-path-demo",
      contains: [/clip-path: path/u, /:hover::before/u], verification: "publisher-demo" }],
    entry: {
      id: "technique/css-clip-path", kind: "technique", name: "CSS Clip Path 轮廓过渡", evidenceLevel: practice,
      componentTypes: ["button"], technology: "CSS clip-path",
      description: "在兼容的路径之间过渡装饰层轮廓，保持按钮的布局和操作区稳定。",
      codeReference: "https://github.com/codrops/ButtonHoverStyles/blob/3976fa1b65dced5d330db43c51081787c3e7b46e/css/base.css#L423-L443",
      dependencies: [], limitations: ["先验证路径插值和目标浏览器。保持静态回退。"],
    },
  },
  {
    evidence: [
      { articleId: "wxad/spross", sectionId: "自动内滚动跟随", contains: [/可滚动的父元素/u, /重新计算/u] },
      { articleId: "wxad/spross", sectionId: "自动翻转与偏移", contains: [/上下翻转/u, /左右偏移/u, /箭头/u] },
      { articleId: "wxad/spross", sectionId: "自适应高度", contains: [/剩余的屏幕空间/u, /动态/u] },
    ],
    entry: {
      id: "pattern/adaptive-popover", kind: "pattern", name: "自适应锚定弹层", evidenceLevel: practice,
      componentTypes: ["popover"], description: "弹层挂到外层避开滚动裁切，监听滚动祖先并重算与锚点的关系。",
      visualCharacteristics: ["主轴不足时翻转，同侧横向空间不足时偏移，箭头跟随。", "按剩余空间动态调整高度。"],
      interactionCharacteristics: ["滚动容器移动后重新定位与测高。"],
      applicableScenarios: ["窄空间下的长名单与日期选择。"],
      constraints: ["只在可见时注册位置更新。独立选择键盘与焦点语义。"],
    },
  },
  {
    evidence: [
      { articleId: "emil/agents-with-taste", sectionId: "transferring-taste", contains: [/scale/iu, /Flowchart/iu] },
      { articleId: "wxad/facing-agents-and-designers", sectionId: "动画词汇表", contains: [/使用场景/u, /案例/u] },
      { articleId: "wxad/facing-agents-and-designers", sectionId: "讨论与走查", contains: [/预览链接/u, /锚点/u] },
    ],
    entry: {
      id: "principle/executable-design-judgment", kind: "principle", name: "把设计判断写成可执行规则", evidenceLevel: practice,
      componentTypes: [], relatedComponents: [],
      description: "Emil 用意图到参数的规则与缓动决策树传递判断。设计垂点把词汇、真实案例和带元素定位的预览走查连起来。",
      rationale: "说明观感差异对应的具体原因，帮助设计师与 Agent 对同一交互作出可描述的选择。",
      applicableScenarios: ["可重复观察的交互动效和产品用例。"],
      unsuitableScenarios: ["没有真实任务、使用情境或反例可评审。"],
    },
  },

];

const coreRecipes = [
  {
    id: "recipe/toolbar-button", kind: "recipe", name: "主次清晰的工具栏按钮", evidenceLevel: derived, componentTypes: ["button"],
    targetComponent: "button", targetScenario: "工作区工具栏同时有一个主要命令和多个同级次要命令。",
    principles: ["principle/action-hierarchy"], patterns: [], interactions: ["interaction/hover-fill"],
    techniques: [], confidence: "medium",
    constraints: ["只在同级次要操作间共享背景。避免把不同风险级别的操作编组。"],
    accessibilityRules: ["使用原生按钮语义，保持 :focus-visible 可见，确保名称和启用状态清晰。"],
    implementationHints: ["先用静态填充分出主次。仅在语义连续的次要组内移动单一背景层；跨组、键盘或减弱动效使用各自独立的状态。"],
  },
  {
    id: "recipe/compact-action-card", kind: "recipe", name: "紧凑工作台中的可操作卡片", evidenceLevel: derived, componentTypes: ["card"],
    targetComponent: "card", targetScenario: "多个相邻卡片都是可进入的条目，默认视觉需要克制。",
    principles: ["principle/action-hierarchy"], patterns: [], interactions: ["interaction/hover-fill"], techniques: [], confidence: "medium",
    constraints: ["同组卡片用途一致，具有清晰主入口。跨行或异高时先对照静态反馈，出组后清除背景。"],
    accessibilityRules: ["使用可聚焦的链接或按钮作为主入口。支持无指针与减弱动效。"],
    implementationHints: ["先区分标题和辅助信息，再从较小的缩放幅度试起；只改变装饰层，键盘可单独操作内嵌命令。"],
  },
  {
    id: "recipe/filter-drawer", kind: "recipe", name: "承载筛选子流程的抽屉", evidenceLevel: derived, componentTypes: ["drawer"],
    targetComponent: "drawer", targetScenario: "在保留列表上下文的同时编辑可能需要多步的筛选条件。",
    principles: ["principle/functional-motion"], patterns: ["pattern/floating-drawer"], interactions: ["interaction/drawer-dismiss"],
    techniques: ["technique/dialog-primitive-focus", "technique/direct-drawer-transform"], confidence: "medium",
    constraints: ["将桌面悬浮尺寸和移动端滚动仲裁分别验证。关闭前处理未提交状态。"],
    accessibilityRules: ["提供标题与关闭控件，打开时进入面板，关闭后把焦点还给触发器。"],
    implementationHints: ["以 Dialog primitive 管理焦点；移动端先滚动，到顶且冷却结束后才交接手势。释放后按距离、方向、速度和未保存状态选择关闭或复位；多步内容用内层位移交代方向。"],
  },
  {
    id: "recipe/contextual-dialog", kind: "recipe", name: "保留触发上下文的确认对话框", evidenceLevel: derived, componentTypes: ["dialog"],
    targetComponent: "dialog", targetScenario: "需要在当前页面对低频、具有明确入口的操作二次确认。",
    principles: ["principle/action-hierarchy", "principle/functional-motion", "principle/frequent-actions"], patterns: [],
    interactions: ["interaction/dialog-click-origin"], techniques: ["technique/dialog-primitive-focus"], confidence: "medium",
    constraints: ["低频打开可用轻量展开。频繁出现时优先即时呈现。"],
    accessibilityRules: ["保留 Dialog 标题、Escape 和焦点回归。危险操作的默认焦点落在安全选项。"],
    implementationHints: ["指针从可见触发位置展开；键盘可用触发器中心，无稳定锚点或减弱动效则即时出现。外观动画与焦点进入、返回独立。"],
  },
] satisfies Array<KnowledgeEntry & { kind: "recipe" }>;

// Original practice describes the core behavior. Editorial constraints remain explicitly derived.
const derivedFields = {
  principle: ["applicableScenarios", "unsuitableScenarios"],
  pattern: ["applicableScenarios", "constraints"],
  interaction: ["accessibility", "performanceConstraints", "implementationTechniques"],
  technique: ["limitations"],
  "quality-rule": ["limitations"],
} satisfies Record<Exclude<Knowledge["kind"], "recipe">, string[]>;

export const rules = coreRules.map(({ entry, evidence }) => ({
  evidence,
  entry: {
    ...entry,
    ...(qualityNotes[entry.id] ? { analysis: qualityNotes[entry.id] } : {}),
    ...(entry.kind === "recipe" ? {} : {
      fieldEvidenceLevels: Object.fromEntries(derivedFields[entry.kind].map((key) => [key, derived])),
    }),
  } satisfies KnowledgeEntry,
}));
export const recipes = coreRecipes.map((entry) => ({ ...entry, analysis: qualityNotes[entry.id] }));
