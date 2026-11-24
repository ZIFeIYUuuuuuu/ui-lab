import type { ShowcaseCategory } from "../components/curation-types";

type Experiment = {
  name: string;
  category: ShowcaseCategory;
  componentType: string;
  objective: string;
  rationale: string;
  knowledgeIds: string[];
  recipeId?: string;
  a: string;
  b: string;
  input: string;
  states: string[];
  parameters: string;
  tradeOffs: string;
  limitations: string;
};

export const experiments = {
  "shared-hoverfill": {
    name: "共享选区", category: "cursor", componentType: "navigation",
    objective: "在排版工具栏里试切换标注、图层与导出，观察临时指向和已选状态。",
    rationale: "同组工具共用一个临时背景，焦点可接手同一视觉层，已选工具始终保持独立边线与读出。",
    knowledgeIds: ["pattern/map-wxad-springen-6", "principle/map-wxad-making-fluid-interfaces-3", "pattern/book-hierarchy"],
    recipeId: "interaction-recipe/shared-hoverfill",
    a: "每个按钮自己的色面短暂淡入，移动距离不影响反馈。",
    b: "一个背景随指针和焦点移动，改选时从当前位置继续。",
    input: "跨项悬停、Tab、Enter 或轻触，再离开整组。",
    states: ["初始选中", "悬停和聚焦", "切换期间", "离组恢复", "触屏已选"],
    parameters: "A 淡入 160 ms。B 位移与宽度 190 ms，显隐 110 ms，减少动态下直接切换。",
    tradeOffs: "局部色面适合间距大或独立的目标。共享层适合相邻互斥选项，测量与焦点优先级是额外成本。",
    limitations: "站内示例为单行三项。跨行、多选与复杂字体缩放需重新测量。",
  },
  "origin-popover": {
    name: "原点感知浮层", category: "overlay", componentType: "popover",
    objective: "打开校样工具区两端的画布和对齐设置，比较浮层从何处出现。",
    rationale: "改变浮层开合原点可让操作与来源按钮保持空间关系。此处用同一场景比较居中缩放与定向缩放。",
    knowledgeIds: ["principle/map-emil-good-vs-great-animations-2", "principle/map-wxad-spross-4", "pattern/book-elevation"],
    a: "面板围绕自身中心缩放。",
    b: "面板根据当前触发器动态选择左上或右上原点。",
    input: "交替开启两侧按钮，快速反向，使用 Escape 关闭。",
    states: ["初始收起", "打开中", "左右触发器切换", "退出中", "关闭归焦"],
    parameters: "透明度 170 ms，缩放 210 ms。两方案都采用 0.9 至 1 的缩放。",
    tradeOffs: "居中方案位置无关，便于复用。定向方案提供可追踪来源，需要同步处理实际落点。",
    limitations: "只展示同一容器的左右边，未涵盖向上翻转与跨滚动层门户。",
  },
  "asymmetric-list": {
    name: "错时增删清单", category: "motion", componentType: "list",
    objective: "在校样清单频繁添加和移除任务，观察位置与可见性的变化顺序。",
    rationale: "删除时先降低旧项的可见度，再让邻项补位，帮助辨认离开的对象。",
    knowledgeIds: ["principle/map-wxad-functional-motion-6", "technique/map-emil-great-animations-7", "pattern/book-spacing-groups"],
    a: "位置和透明度同步改变。",
    b: "先给新增项留空间再显色；移除时先淡出再收窄空间。",
    input: "快速添加两个条目，再连续删除并核对可聚焦目标。",
    states: ["初始清单", "新增入场", "移除淡出", "移除收缩", "焦点回到可用控件"],
    parameters: "两方案均 180 ms；B 在入场约 42%、出场约 45% 处切换相位。",
    tradeOffs: "同步适合密集批量更新。错时利于单条辨认，减少了布局移动与消失同时发生的视觉负担。",
    limitations: "清单最多五条，真实高密度列表仍需测量布局成本。",
  },
  "adaptive-empty": {
    name: "可恢复的空结果", category: "data", componentType: "empty-state",
    objective: "从筛选无结果恢复已归档的观察，再体验首次没有记录的情形。",
    rationale: "根据当前数据状态给出不同文案和下一步。界面即时切换以保持高频筛选响应。",
    knowledgeIds: ["principle/map-emil-you-dont-need-animations-3", "pattern/book-empty", "principle/book-importance"],
    a: "两种空结果共用标题，操作按当前场景提供。",
    b: "分别解释为什么为空，突出当前实际可执行的恢复动作。",
    input: "清除筛选、清空样例，再创建一条观察。",
    states: ["筛选无结果", "恢复已有结果", "首次空数据", "新增后返回结果"],
    parameters: "两方案即时更新。背景、按钮和排版角色独立于状态逻辑。",
    tradeOffs: "通用方案文案精简。上下文方案帮助判断下一步，前提是数据层能区分真实状态。",
    limitations: "样例为本地状态，错误、权限不足与加载等待未纳入。",
  },
  "press-hold": {
    name: "可取消的长按确认", category: "inputs", componentType: "button",
    objective: "比较两步点击和可取消长按保留校样快照。",
    rationale: "按住阶段持续反馈且可以提前松开。确认结果独立于动态效果，另有两步键盘路径。",
    knowledgeIds: ["interaction/map-wxad-functional-motion-5", "interaction/map-emil-7-practical-animation-tips-2", "pattern/book-hierarchy"],
    a: "第一次点击进入确认，第二次才保留快照。",
    b: "按住 650 ms 确认，提前释放回到待操作，另有两步确认入口。",
    input: "短按取消，再长按或用键盘替代路径确认。",
    states: ["等待", "两步确认", "长按进行中", "提前释放", "已保存"],
    parameters: "阈值 650 ms，线性视觉进度，减少动态只显示静态进行状态。",
    tradeOffs: "两步操作容易理解。长按适合触控场景，但阈值须纳入无障碍和误触验证。",
    limitations: "仅保存演示状态。生产高风险指令需要独立风险评估和清晰后果。",
  },
  "layered-toast": {
    name: "可展开的通知层", category: "overlay", componentType: "toast",
    objective: "连续生成三条校样通知，比较列表和堆叠视图的阅读负担。",
    rationale: "默认只让最新消息占据阅读焦点，显式展开后保留可逐条管理的真实队列。",
    knowledgeIds: ["pattern/map-emil-building-a-toast-component-4", "pattern/book-elevation", "principle/map-wxad-adui-6"],
    a: "新到消息逐条排列，可直接阅读并关闭。",
    b: "新消息覆盖上层，旧消息露出边缘，可通过按钮展开查看。",
    input: "发送多条通知，展开队列并关闭一条，然后折叠。",
    states: ["初始消息", "叠放", "展开", "逐条关闭", "再次折叠"],
    parameters: "180 ms 层位置过渡，后层每级下移 0.35 rem，缩放步长 0.045。",
    tradeOffs: "平铺保持每条消息立即可见。堆叠节省空间，对持久错误还需独立入口。",
    limitations: "最多保留三条本地测试消息，真机触觉和读屏体验未验证。",
  },
} satisfies Record<string, Experiment>;

export type ExperimentId = keyof typeof experiments;

export function findExperiment(id: string): Experiment | undefined {
  return Object.hasOwn(experiments, id) ? experiments[id as ExperimentId] : undefined;
}
