/**
 * Per-page manuals, as data.
 *
 * The canvas sections are lifted verbatim from the modal that used to live inside
 * CanvasDock — same wording, checked line by line against CanvasFlow's real key bindings
 * (panOnDrag / selectionOnDrag / nodesDraggable / zoomOnScroll). If the default tool mode
 * ever changes, those three lines change with it.
 *
 * Items are {term?, text} rather than plain strings because the shipped canvas manual uses
 * <b> as a definition-list device (V / H / ➕ 新建 / …). Flattening that to prose would be a
 * visible downgrade of a live surface that no test would notice.
 */

import { TOUR_RESTART_EVENT } from "@/lib/canvas/tour-state";
import { TOUR_SURFACES } from "@/lib/tour/surfaces";
import { VIDEO_WORKSPACE_MODES } from "@/components/moyag/views/modern/video-workspace-mode";

export interface ManualItem {
  /** Rendered bold, ahead of the text. */
  term?: string;
  text: string;
}

export interface ManualSection {
  title: string;
  items: ManualItem[];
}

export interface Manual {
  /** The ViewKey this manual belongs to. */
  view: string;
  title: string;
  sections: ManualSection[];
  /** Event fired by 重看本页引导; null when the page has no tour. */
  restartEvent: string | null;
  /** Canvas only: also offer the guided first-image run. */
  guidedEntry: boolean;
}

const t = (text: string): ManualItem => ({ text });
const b = (term: string, text: string): ManualItem => ({ term, text });

const [AUTO_MODE, MANUAL_MODE] = VIDEO_WORKSPACE_MODES;

export const MANUALS: Record<string, Manual> = {
  canvas: {
    view: "canvas",
    title: "无限画布 · 使用说明",
    // 与 CanvasTour 监听的是同一个常量。这里再写一遍字面量的话,改名之后
    // 「重看新手引导」会静默变成死按钮而测试全绿。
    restartEvent: TOUR_RESTART_EVENT,
    guidedEntry: true,
    sections: [
      {
        title: "画布操作",
        items: [
          t("鼠标滚轮 = 缩放（不用按 Ctrl）"),
          t("默认是「移动」（小手）：左键拖动 = 平移画布；中键 / 右键拖动任何模式下都能平移"),
          // 原文把 V 和 H 挤在一条里、两个键都是粗体;本模型一条只能有一个 term,
          // 所以拆成两条 —— 既保住两个按键提示的强调,读起来也比原来的长句清楚。
          b("V", "要挪动或框选画布上的图，按它切「选择」：左键拖图 = 移动，拖空白 = 框选"),
          b("H", "切回「移动」（小手）"),
          b("按住空格", "任何模式下按住再拖 = 临时平移（光标变小手），松开就回到原来的工具"),
          b("双击任意图片", "全屏放大预览（按 Esc / 点背景关闭）"),
          t("点选图片后，图上方工具条可下载 / 放大 / 加对话 / 抠图 / 调层级"),
          b("✎ 修改", "图片或视频右上角：图片按参考重绘，视频按原描述+你的修改重新生成"),
        ],
      },
      {
        title: "左侧工具栏（本栏）",
        items: [
          b("➕ 新建", "新建画布或新建一个 AI 对话"),
          b("🧩 创意库", "创意脚本（填空式高转化脚本）+ 灵感库（海报/APP/IP/运营/插画风格画廊），一键填入右侧对话，可改再发"),
          b("📁 库", "进入项目库；「资料库」在画布上铺开面板（再点一次或按 Esc 收起），品牌库 / 上传的生产资料也从这里进"),
          b("🔗 分享", "把当前画布分享给公司同事"),
          b("《 隐藏", "收起本栏，左缘会留一个 》把手，点它可再拉出来"),
        ],
      },
      {
        title: "右侧 AI 助手",
        items: [
          t("直接用中文描述你想要的画面，AI 会先给方案、确认后出图"),
          b("@", "可引用画布上的图片作为参考"),
          b("Skills", "选电商主图 / 短视频等模板；Agent 切换自主程度"),
        ],
      },
      {
        title: "底部工具条",
        items: [t("形状 / 画笔 / 文字 / 画框，以及导入本地图片、生成图片 / 视频")],
      },
    ],
  },

  home: {
    view: "home",
    title: "首页 · 使用说明",
    restartEvent: TOUR_SURFACES.home.restartEvent,
    guidedEntry: false,
    sections: [
      {
        title: "从这里开始",
        items: [
          t("在输入框写一句产品描述，点「生成」就会建项目并进入无限画布"),
          t("写得越具体越好用：产品是什么、给谁看、想要什么调性"),
          t("不知道写什么就点顶栏的「无限画布」，进画布慢慢聊"),
        ],
      },
      {
        title: "顶部导航",
        items: [
          t("项目库 / 资料库 / 无限画布 / 剪辑中心 / 3D入口"),
          t("用鼠标的话导航会自动收起，把鼠标移到屏幕最上沿就能叫它回来"),
          t("积分和账号在右上角头像进入的个人中心里"),
        ],
      },
    ],
  },

  projects: {
    view: "projects",
    title: "项目库 · 使用说明",
    restartEvent: TOUR_SURFACES.projects.restartEvent,
    guidedEntry: false,
    sections: [
      {
        title: "项目",
        items: [
          t("「新建项目」可以选进无限画布、剪辑中心或 3D入口"),
          t("点卡片打开项目；卡片右上角的 ⋮ 可以直接跳到剪辑中心 / 3D入口，或删除"),
          t("一个项目下面可以有好几张画布"),
        ],
      },
    ],
  },

  resources: {
    view: "resources",
    title: "资料库 · 使用说明",
    restartEvent: TOUR_SURFACES.resources.restartEvent,
    guidedEntry: false,
    sections: [
      {
        title: "四个分区",
        items: [
          b("品牌库", "品牌配色、字体、logo；建好之后画布出图会自动按它来"),
          b("上传资料", "公司 PPT / PDF，供同事和 AI 参考"),
          b("灵感库", "现成的风格画廊"),
          b("共享给我", "同事分享过来的画布"),
        ],
      },
    ],
  },

  "video-studio": {
    view: "video-studio",
    title: "剪辑中心 · 使用说明",
    restartEvent: TOUR_SURFACES["video-studio"].restartEvent,
    guidedEntry: false,
    sections: [
      {
        title: "两种做法",
        // 档位名与说明取自页签渲染的同一份常量,别在这儿另抄一遍
        items: [
          b(AUTO_MODE.label, `${AUTO_MODE.caption}，用对话描述剪辑要求`),
          b(MANUAL_MODE.label, `${MANUAL_MODE.caption}，自己在时间线上摆`),
          t("两边随时可切"),
        ],
      },
      {
        title: "素材",
        items: [t("自动剪辑和手动剪辑共用当前项目的素材库，成片也归在这个项目下面"), t("切换项目会切换整套剪辑素材上下文")],
      },
      {
        title: "开始自动剪辑",
        items: [t("空项目点击中央「上传视频」或把视频拖入画布；也可以用右下角「上传素材」继续添加"), t("在右侧说明目标时长、保留内容和删减要求，发送后等待回复；需要确认的操作会在对话中提示")],
      },
      {
        title: "查看与修改",
        items: [t("成片可播放后，点击「定位成片」跳到画布里的成片卡片，再通过对话提出修改要求"), t("也可以切换到「手动剪辑」调整片段")],
      },
    ],
  },

  model3d: {
    view: "model3d",
    title: "3D入口 · 使用说明",
    restartEvent: TOUR_SURFACES.model3d.restartEvent,
    guidedEntry: false,
    sections: [
      {
        title: "输入分流",
        items: [
          b("智能识别", "文字、图片或 3D 文件先判型,再进入对应链路"),
          b("文字描述", "规则零件走参数化 CAD,可改尺寸并导出 STEP"),
          b("图生 3D", "传一张产品图生成模型"),
          b("上传模型", "已有 GLB / FBX / OBJ / STL 直接传"),
          t("网格件可导出手板打样文件;参数化件还能导出 STEP 与工程图纸"),
        ],
      },
    ],
  },

  profile: {
    view: "profile",
    title: "个人中心 · 使用说明",
    // 这一页没有 tour:未登录时它整页就是登录页,登录后每张卡片自明,再插一层引导是噪音
    restartEvent: null,
    guidedEntry: false,
    sections: [
      {
        title: "账号",
        items: [
          t("这里看积分余额和当前套餐"),
          b("AI 标识设置", "控制生成内容上的 AI 标识，第一次进画布时问过一次，之后随时能改"),
        ],
      },
    ],
  },
};

export function getManual(view: string): Manual | null {
  return MANUALS[view] ?? null;
}
