/**
 * 新手首次引导的四步内容(纯数据)。
 *
 * ⚠️内容是**照我们自己的画布**写的,不是照参考稿翻译的。参考稿里两张卡在我们这儿是错的:
 *  ① 「Ctrl + 滚轮缩放」——我们 zoomOnScroll 开着,滚轮**直接**缩放,不用按 Ctrl。
 *     (「Space + 左键平移」参考稿是对的:xyflow 的 panActivationKeyCode 默认就是 'Space',
 *      一直能用,只是以前既没写进文档也没给光标反馈,等于没人知道。)
 *     中键/右键拖任何模式都平移,左键拖的含义看当前模式:默认「移动(小手)」左键拖=平移,
 *     切「选择」后左键拖空白是**框选**。
 *  ② 「图层和编辑历史面板」——我们没有图层面板,那块位置是 MiniMap / Controls / 撤销重做。
 *
 * 改这里的文案 = 改用户看到的第一课,请同步核对 CanvasFlow 的真实按键绑定;
 * 内容有实质变化时把 tour-state.ts 的 TOUR_VERSION 推一位,让老用户重新看一次。
 */

import type { Placement } from "./tour-place";

export interface TourStep {
  id: string;
  /** 纯属性选择器(如 `[data-canvas-dock]`);null = 无锚点,卡片居中且不挖洞 */
  anchor: string | null;
  /**
   * 主锚点没命中时改试它。之所以需要:Dock 一收起来整棵树都不渲染,
   * `data-canvas-dock` 直接消失 —— 没有兜底的话那一步就是一张指着空气的卡片。
   */
  fallbackAnchor?: string | null;
  title: string;
  bullets: string[];
  placement: Placement;
}

export const TOUR_STEPS: TourStep[] = [
  {
    id: "chat",
    anchor: "[data-canvas-chat-panel]",
    title: "跟 AI 说中文，它把图画到画布上",
    // ⚠️「先给方案、确认后出图」只在 Agent 档成立。输入框下面那个下拉有三档,
    //   另外两档是发送即出 —— 早期文案把 Agent 的行为当成了通用行为,把用户教错了。
    bullets: [
      "直接用中文描述你想要的画面",
      "输入框下面的下拉决定怎么出：Agent = 先给方案、你打「确认」才画；图像 = 发送即出图（10 积分）；视频 = 一句话直出片（60 积分）",
      "用 @ 引用画布上已有的图作参考；Skills 里选电商主图 / 短视频等模板",
    ],
    // 面板贴在屏幕右缘,卡片只能往左摆
    placement: "left",
  },
  {
    id: "gestures",
    anchor: null,
    title: "画布怎么走",
    bullets: [
      "滚轮 = 缩放（不用按 Ctrl）",
      "默认「移动」（小手）：左键拖 = 平移；中键 / 右键随时都能平移",
      "按 V 切「选择」才能拖动图片、拖空白框选（按 H 切回小手）",
      "任何模式下按住空格再拖 = 临时平移，松开就回到原来的工具",
      "双击任意图片 = 全屏预览，Esc 关闭",
    ],
    placement: "center",
  },
  {
    id: "toolbar",
    anchor: "[data-canvas-toolbar-dock]",
    title: "不想让 AI 出手时，自己画",
    bullets: [
      "导入本地图片 / 视频；形状・画笔・文字・画板",
      "✨ 标记的三个 = 直接出 AI 图 / 视频 / 文字",
      "这条工具栏可以拖到你顺手的位置",
    ],
    // 工具条默认在底部居中,卡片摆上方
    placement: "top",
  },
  {
    id: "dock",
    anchor: "[data-canvas-dock]",
    // 收起态整个 Dock 节点都不渲染,只剩左缘一个把手 —— 没有这条兜底,回头客会看到一张指着空气的卡
    fallbackAnchor: "[data-canvas-dock-toggle]",
    title: "素材和灵感都在左边",
    bullets: [
      "🧩 创意库：现成脚本 + 灵感画廊，一键填进对话",
      "📁 资料库 / 品牌库；🔗 分享给同事",
      "❓ 使用说明书，随时能重看这份引导",
    ],
    placement: "right",
  },
  {
    id: "header",
    anchor: "[data-canvas-project-widget]",
    title: "画完了怎么走",
    bullets: [
      "「项目」回项目库，你的画布都存在那儿",
      "标题下面是画布切换器，一个项目可以有好几张画布",
      "顶部导航的「剪辑中心」把素材做成视频，「3D入口」把产品图变成 3D 模型",
    ],
    // 悬浮件在画布左上,卡片往下摆
    placement: "bottom",
  },
];
