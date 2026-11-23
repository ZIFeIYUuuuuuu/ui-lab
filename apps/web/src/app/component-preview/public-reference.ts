export type Recreation = {
  file: string;
  url: string;
  observed: string[];
  behaviors: string[];
  differences: string[];
};

export const registryRecreations: Readonly<Record<string, Recreation>> = {
  "motion-primitives/morphing-dialog": {
    file: "morphing-dialog", url: "https://motion-primitives.com/docs/morphing-dialog",
    observed: ["点击缩略卡片后详情与全屏遮罩出现", "Escape 后浮层与遮罩移除"],
    behaviors: ["同位置卡片到模态浮层的几何变形", "Escape 退出、归焦与减少动态效果"],
    differences: ["自制潮汐档案场景，使用原生 dialog 和 Web Animations。几何缓动和 310 ms 进入为站内设计。"],
  },
  "react-bits/blur-text": {
    file: "blur-text", url: "https://reactbits.dev/text-animations/blur-text",
    observed: ["刷新后先出现第一词，后续词仍模糊；站点可切换 375 px 预览"],
    behaviors: ["CSS 分组对焦、自动入场与键盘重播", "静态读序及减少动态效果"],
    differences: ["原创中文排版，使用四组固定短语和 CSS 关键帧。站内时序、方向、字距和配色独立设计。"],
  },
  "react-bits/decrypted-text": {
    file: "decrypted-text", url: "https://reactbits.dev/text-animations/decrypted-text",
    observed: ["Chromium 1280 px 和 375 px 的公开预览中，初始解码终态可读，悬停后字组反复替换，前缀仍可辨认"],
    behaviors: ["定宽字符逐步恢复", "指针进入、按键或轻触重播", "减少动态效果下保留可读终态"],
    differences: ["原创深空信号场景使用等宽字符、约 720 ms 的单次解码；上游循环和可配置变体未纳入。"],
  },
  "react-bits/elastic-slider": {
    file: "elastic-slider", url: "https://reactbits.dev/components/elastic-slider",
    observed: ["Chromium 1280 px 中悬停轨道高约 5→9 px，拖过右端轨道宽约 350→367 px，松手后回到 350 px", "375 px 窄屏出现相同弹性，方向键能调整数值"],
    behaviors: ["拖动时调整音量，越界时数值钳位、轨道继续拉伸", "松手回弹，原生范围输入处理方向键和跳至端点", "减少动态效果时维持稳定轨道"],
    differences: ["原创音量场景采用 0–100 整数、原生范围输入和 CSS 溢出回弹。高度、曲线、配色由 UI Lab 设计。"],
  },
  "react-bits/threads": {
    file: "threads", url: "https://reactbits.dev/backgrounds/threads",
    observed: ["Canvas 随时间变化；移动指针时画面继续变化；375 px 可渲染"],
    behaviors: ["SVG 等高线位相起伏和指针纵向偏移", "离屏暂停、键盘暂停与静态终态"],
    differences: ["原创等高线图案使用有限幅度的纵向偏移与 CSS 循环，采用固定 SVG 路径。上游 Canvas 的指针贡献无法与时间变化独立量化。"],
  },
};

export const aceternityTerms = "https://ui.aceternity.com/licence";
const references = {
  "aceternity-ui/3d-card-effect": {
    name: "3D Card Effect",
    file: "tilt-card", url: "https://ui.aceternity.com/components/3d-card-effect",
    observed: ["Chromium 中移入卡片后出现非单位 3D 旋转矩阵，移出后向初始角度恢复"],
    behaviors: ["CSS 透视和指针双轴旋转", "移出归位，键盘及触屏可切换深度图层提示"],
    differences: ["原创轨道图案、配色和图层提示。140 ms 响应与旋转幅度为站内设计。"],
  },
  "aceternity-ui/spotlight": {
    name: "Spotlight",
    file: "spotlight-entry", url: "https://ui.aceternity.com/components/spotlight",
    observed: ["页面入场的光束透明度从 0 增长到接近 1，伴随位置变化", "375 px 页面可查看"],
    behaviors: ["倾斜暖光入场、键盘重播及减少动态效果"],
    differences: ["原创夜间展映场景以 CSS 椭圆光斑替代参考 SVG，940 ms 时长和方向为站内选择。"],
  },
} satisfies Record<string, Recreation & { name: string }>;

export const publicReferences = new Map<string, Recreation & { name: string }>(Object.entries(references));
