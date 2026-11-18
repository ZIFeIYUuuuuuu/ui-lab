import { MAX_VIRAL_FRAMES, VIRAL_REMAKE_SKILL_ID } from "@/lib/canvas-agent/viral-remake";
import { isConfirmOnlyMessage } from "@/lib/canvas-agent/protocol";

export type CanvasSkillMode = "image-gen" | "video-gen";

export interface RawCanvasSkill {
  id: string;
  category: string;
  name?: string;
  title?: string;
  description?: string;
  prompt: string;
  enabled?: boolean;
  engine?: string;
  guide?: string;
  setSlots?: string[];
  /** 服务端 /api/skills 贴的标：该技能是否「升级中」（与角色无关的事实）。 */
  upgrading?: boolean;
  workspace?: "video-studio";
  /** Official DSH runtime resource bound to this Skill, when applicable. */
  runtimeResource?: string;
  runtimeVersion?: string;
  source?: { repository: string; commit: string; license: string };
}

export interface CanvasSkill {
  id: string;
  category: string;
  title: string;
  description: string;
  prompt: string;
  mode: CanvasSkillMode;
  engine?: string;
  guide?: string;
  setSlots?: string[];
  /** 「升级中」技能：非 super_admin 在面板里置灰不可选。缺省 false。 */
  upgrading?: boolean;
  workspace?: "video-studio";
  runtimeResource?: string;
  runtimeVersion?: string;
  source?: { repository: string; commit: string; license: string };
}

export interface SkillCategory {
  id: string;
  name: string;
  count?: number;
}

export interface SelectedCanvasSkill {
  id: string;
  title: string;
  category: string;
  mode: CanvasSkillMode;
  engine?: string;
  /** 注册表默认 prompt(engine 技能发送时作为真实指令,用户输入只是补充) */
  prompt?: string;
  /** 引导语,选中后作 composer 占位符 */
  guide?: string;
  setSlots?: string[];
  workspace?: "video-studio";
  runtimeResource?: string;
  runtimeVersion?: string;
}

// 设计指引排最前:当前先聚焦电器类种子客户
export const FEATURED_SKILL_IDS = [
  "design-guide",
  "seedance-video",
  "one-shot-video",
  "cross-platform",
  "logo-design",
  "ugc-lifestyle",
];

// 仅在「试试这些 Skills」推荐位隐藏(完整 Skills 面板 SkillsPopup 仍可选、功能不变)。
// instagram-post:暂不主推;appliance-main:推荐位让位给设计指引;均保留在技能库。
const SUGGESTION_HIDDEN_SKILL_IDS = new Set(["instagram-post", "appliance-main"]);

/**
 * 在**所有前端技能面板**隐藏(推荐位 + 完整 Skills 面板 SkillsPopup)。
 * 与 SUGGESTION_HIDDEN_SKILL_IDS 的区别:那一层只摘推荐位、技能库里还翻得到;这一层界面上彻底看不到。
 *
 * ⚠️ 两层都**只动展示、绝不动 enabled**。这里躺着的是电器六技能
 *    (见 canvas-agent/tools 的 generate_ecommerce_shot 枚举与 ecommerce/kb-appliance),
 *    Agent 出「六张连出=一套详情页」时仍要调它们;改成 enabled:false 会让
 *    /api/skills?id= 与 /api/skills/[id]/generate 对它们返 404,整条套图链路当场断。
 *
 * 2026-08-18 由 appliance-feature 一个扩到整组六个:用户要「界面上删掉这六个」但明确
 * 「仅仅只是做不显示处理」—— 六个一起隐藏后 appliance 分类计数归零,
 * 由 categoriesWithVisibleCount 把空分类一并从左栏摘掉。
 */
export const UI_HIDDEN_SKILL_IDS = new Set([
  "appliance-main",
  "appliance-model",
  "appliance-scene",
  "appliance-detail",
  "appliance-feature",
  "appliance-benefit",
]);

/** 前端可见技能:只滤掉全局下架的,顺序原样。SkillsPopup 的分类计数也据此重算,免得数字与列表对不上。 */
export function visibleSkillsForUi(skills: CanvasSkill[]): CanvasSkill[] {
  return skills.filter((skill) => !UI_HIDDEN_SKILL_IDS.has(skill.id));
}

/**
 * 左栏分类:计数按**前端真正会渲染的列表**重算,并丢掉归零的分类。
 *
 * 丢空分类这一步是必须的,不是顺手美化 —— 服务端 /api/skills/categories 数的是全部 enabled 技能,
 * 而下架是纯前端的事。整组下架后若只重算不丢弃,左栏会留一个「电器套图 0」:点得进去、里面空空如也,
 * 比留着原样更像坏了。
 */
export function categoriesWithVisibleCount(categories: SkillCategory[], visibleSkills: CanvasSkill[]): SkillCategory[] {
  return categories
    .map((category) => ({ ...category, count: visibleSkills.filter((skill) => skill.category === category.id).length }))
    .filter((category) => category.count > 0);
}

export function skillModeForCategory(category: string): CanvasSkillMode {
  return category === "video" || category === "video_editing" ? "video-gen" : "image-gen";
}

/**
 * 电商套图确认门:整条消息是"纯确认词"才算确认;夹带具体要求(如「确认,但换成5张」)落进补充分支(安全方向)。
 * 判据本体在 canvas-agent/protocol,与自动命名共用同一条正则——两边必须同判,详见那里的注释。
 */
export function isEcommerceConfirm(text: string): boolean {
  return isConfirmOnlyMessage(text);
}

export function normalizeSkill(skill: RawCanvasSkill): CanvasSkill {
  const title = skill.title || skill.name || skill.id;
  return {
    id: skill.id,
    category: skill.category,
    title,
    description: skill.description || skill.prompt,
    prompt: skill.prompt,
    mode: skillModeForCategory(skill.category),
    engine: skill.engine,
    guide: skill.guide,
    setSlots: skill.setSlots,
    upgrading: skill.upgrading === true,
    workspace: skill.workspace,
    runtimeResource: skill.runtimeResource,
    runtimeVersion: skill.runtimeVersion,
    source: skill.source,
  };
}

// 默认席位 = FEATURED_SKILL_IDS 的长度:推荐位少一张时**不从 rest 回填**
// (回填会冒出用户没点过名的新卡片,「仅删除」要的是少一张,不是换一张)。
export function pickFeaturedSkills(skills: CanvasSkill[], limit = FEATURED_SKILL_IDS.length): CanvasSkill[] {
  const visible = visibleSkillsForUi(skills).filter((skill) => !SUGGESTION_HIDDEN_SKILL_IDS.has(skill.id));
  const byId = new Map(visible.map((skill) => [skill.id, skill]));
  const featured = FEATURED_SKILL_IDS.map((id) => byId.get(id)).filter((skill): skill is CanvasSkill => Boolean(skill));
  const rest = visible.filter((skill) => !FEATURED_SKILL_IDS.includes(skill.id));
  return [...featured, ...rest].slice(0, limit);
}

export function applySkillToComposer(skill: CanvasSkill): { input: string; selectedSkill: SelectedCanvasSkill } {
  return {
    // engine 技能的 prompt 是引擎指令,不灌进输入框(用户看的是 guide 引导语,发送时引擎自己带指令);
    // 普通技能保持注入,prompt 本身就是可编辑的出图描述
    input: skill.engine ? "" : skill.prompt,
    selectedSkill: {
      id: skill.id,
      title: skill.title,
      category: skill.category,
      mode: skill.mode,
      engine: skill.engine,
      prompt: skill.prompt,
      guide: skill.guide,
      setSlots: skill.setSlots,
      workspace: skill.workspace,
      runtimeResource: skill.runtimeResource,
      runtimeVersion: skill.runtimeVersion,
    },
  };
}

/** 爆款复刻发送时提取标记图作拆解帧:按标记号升序(=用户按播放顺序打标),封顶防成本失控;
 * 其它技能/无标记一律 undefined,请求体不挂空键 */
export function viralFrameUrlsForSend(
  skill: SelectedCanvasSkill | null,
  marks: Array<{ mark: number; url: string }>
): string[] | undefined {
  if (skill?.id !== VIRAL_REMAKE_SKILL_ID || !marks.length) return undefined;
  return [...marks]
    .sort((a, b) => a.mark - b.mark)
    .slice(0, MAX_VIRAL_FRAMES)
    .map((m) => m.url);
}

export type ChatSendRoute = "generate-image" | "chat" | "ecommerce-set" | "video-gen" | "lovart-direct";

/** Composer 发送档位。原定义在 CanvasChatPanel,随 resolveComposerRoute 迁来此处收口。 */
export type ComposerMode = "agent" | "image" | "video";

export interface ChatGeneratePayload {
  prompt: string;
  referenceImageUrl?: string;
}

/**
 * 直通模式的**客户端**开关 —— 现**恒为 false**,因为 Lovart 已于 2026-08-18 在生产完全关停
 * (用户决策「完全不再调 Lovart」),服务端 `LOVART_DIRECT_MODE=off` → 端点 `/api/canvas/[id]/lovart`
 * 恒返 404。**客户端根本不该再路由过去。**
 *
 * 🚨 为什么硬编码而不读 env:旧实现读构建期变量 `NEXT_PUBLIC_LOVART_DIRECT_MODE`,而建车脚本一直把它
 *    烤成 "on"(拆 Lovart 子系统风险高、一直没拆)→ 客户端把 image-gen 类技能路由到 lovart-direct。
 *    旧注释曾宣称「前端开/后端关 → 404 后**回落老路**」为此背书 —— **那条回落从未实现**:
 *    `CanvasChatPanel` 的 lovart-direct 分支拿到 404 是直接弹「生成失败 Lovart 直通模式未启用」并
 *    return,不回落。于是 image-gen 类技能(含亚马逊套图,因为 skillModeForCategory 对非 video 一律给
 *    image-gen)自 08-18 起就撞死这条路。硬编码 false 是**与那个烤进去的变量无关**的收口:客户端一律
 *    不碰死端点,亚马逊套图落回 `ecommerce-set`(确定性套图管线)、普通图像技能落回 `generate-image`。
 *
 * 🔁 若将来真要重启 Lovart:这里改回读 env + 后端 `LOVART_DIRECT_MODE=on` + **补上 404 回落**
 *    (那条一直缺),三者齐了再放开。
 */
export function isLovartDirectClientEnabled(): boolean {
  return false;
}


/**
 * 两步门的语言标记。带这些字样的 skill prompt 是**给 Agent 的门指令**
 * (先出方案 → 等确认),直通模式注入它等于把门请回来。
 * ⚠️ 判据落在"内容里有没有门"而不是"engine 是不是 social" ——
 *    电商类的 prompt 其实是干净的出图指令(且自带白底规范),一刀切会白丢它。
 */
const GATE_MARKERS = [
  "propose_plan",
  "请我回复",
  "等我确认",
  "确认后再",
  "我回「确认」",
  "回复「确认」",
  "先给出",
  "登记一个成品方案",
];

export function promptCarriesGate(prompt: string): boolean {
  return GATE_MARKERS.some((m) => prompt.includes(m));
}

/**
 * 直通模式的 brief。点技能卡时用户往往一个字没打(指令在技能自带的 prompt 里),
 * 直接发空串会被服务端判"缺少内容" —— 2026-08-18 真机踩到。
 *
 * 取材顺序:用户原话 > 不带门的 skill prompt > description + guide。
 * 三者都空才算真的没内容。
 */
export function buildDirectBrief(skill: SelectedCanvasSkill | null, userText: string): string {
  const typed = userText.trim();
  const parts: string[] = [];

  if (skill) {
    // 成套技能:先声明要几张、都是哪几张。技能自带的 prompt 往往是**单张**指令
    // (amazon-listing 写的是"生成一张亚马逊主图"),旧管线靠服务端按槽位改写 9 次才出整套;
    // 直通模式只发一次,不点明张数就只会拿回 1 张 —— 2026-08-18 真机确认。
    if (skill.setSlots?.length) {
      parts.push(
        `用这张图做「${skill.title}」，共 ${skill.setSlots.length} 张：${skill.setSlots.join("、")}。每张单独成图。`
      );
    }
    if (skill.prompt && !promptCarriesGate(skill.prompt)) {
      // 成套时技能 prompt 是**主图**的规范(它原文就写"生成一张主图"),
      // 不加限定直接并列会和上面的"共 N 张"打架,也会让场景图被套上白底要求。
      parts.push(skill.setSlots?.length ? `其中主图须遵守：${skill.prompt.trim()}` : skill.prompt.trim());
    } else {
      // SelectedCanvasSkill 只带 title/guide(description 不在这个投影里),用它们兜底
      const guide = (skill.guide ?? "").trim();
      parts.push(guide ? `按「${skill.title}」的要求出图。${guide}` : `按「${skill.title}」的要求出图。`);
    }
  }
  if (typed) parts.push(skill && parts.length ? `用户补充：${typed}` : typed);

  return parts.join("\n\n").trim();
}

/** 发送分流:engine=ecommerce 走确定性套图端点;其余带 engine 的两步门技能 prompt 是给 Agent 的指令,走对话;
 * 普通图像技能(prompt 即出图指令)且生成通道就绪时直出图落画布;视频技能与普通消息走对话。
 *
 * ⚠️ 直通模式(第三参)开启时,图片类诉求**整条绕开两步门**直发 Lovart。
 *    视频与口播到不了那一支:口播的 category 就是 video → mode 判成 video-gen,
 *    这是**结构性**边界,不是一个可能写错的运行时条件。
 *    开关显式传参而非在函数里读 env —— 纯函数才测得动。 */
export function resolveSendRoute(
  skill: SelectedCanvasSkill | null,
  canGenerate: boolean,
  lovartDirect: boolean = isLovartDirectClientEnabled(),
): ChatSendRoute {
  // ⚠️ 必须是**明确的出图技能**。曾写成 `mode !== "video-gen"`,skill 为 null(自由输入)时也成立,
  //    于是"帮我做个视频"这种没选技能的话会被送去 Lovart 出图 —— 违反"视频走原有"。
  //    自由输入要走直通需要意图分类,那是另一件事;在此之前宁可漏开不错开。
  if (lovartDirect && canGenerate && skill?.mode === "image-gen") return "lovart-direct";
  if (skill?.engine === "ecommerce") return "ecommerce-set";
  // 遗留 model3d 技能(3D 已独立成「3D入口」)落进下面的通用 engine 分支 → 对话,不再有专属管线
  if (skill?.engine) return "chat";
  return skill?.mode === "image-gen" && canGenerate ? "generate-image" : "chat";
}

/** Composer 总分流:engine 技能在任何档位下按引擎走(图像/视频直出档位也压不过——
 * 那类技能的 prompt 是给 Agent 的指令,不是出图/出片描述);
 * 视频档位的其余消息直出片;图像档位的其余消息直出图;Agent 档位按技能分流。
 * canGenerateVideo 缺省 false:画布视频通道没注册上就别假装能出片,老实回落对话。 */
export function resolveComposerRoute(
  mode: ComposerMode,
  skill: SelectedCanvasSkill | null,
  canGenerate: boolean,
  canGenerateVideo = false,
  lovartDirect: boolean = isLovartDirectClientEnabled(),
): ChatSendRoute {
  // ⚠️⚠️ 直通判据必须放在**这个**函数、且在 engine 判断之前。
  //    2026-08-18 踩过:只改了下面的 resolveSendRoute,而 CanvasChatPanel 调的是本函数,
  //    engine==="ecommerce" 在第一行就返回了,改动永远执行不到 —— 测试全绿但测的是
  //    一个没被调用的函数(假绿)。判据从此钉在本函数上。
  //    视频与口播被两道排除挡住:composer 档位为 video,或 skill 的 mode 为 video-gen
  //    (口播 category=video → mode=video-gen),两者都到不了直通。
  if (lovartDirect && canGenerate && mode !== "video" && skill?.mode === "image-gen") return "lovart-direct";
  if (skill?.engine === "ecommerce") return "ecommerce-set";
  if (skill?.engine) return "chat";
  if (mode === "video") return canGenerateVideo ? "video-gen" : "chat";
  if (mode === "image" && canGenerate) return "generate-image";
  return resolveSendRoute(skill, canGenerate, lovartDirect);
}

/**
 * 组装**电商套图**请求体。
 *
 * 单拎成纯函数是为了让「风格有没有真的发出去」可测:这个组件没有 jsdom、渲染不了,
 * 而 lookId 漏发正是本次要修的 bug 本身 —— 只在路由侧测「收到 lookId 会用」是不够的,
 * 谁把客户端这一行删了,路由测试照样全绿而 bug 原样复活。
 * 对着源码 grep 一个 `lookId` 也不算数:它在别处(agent 请求体)也出现,永远命中。
 */
export interface EcommerceSetPayloadInput {
  canvasId: string;
  productImageUrl?: string;
  detailImageUrls?: string[];
  userText?: string;
  model?: string;
  overrides: Record<string, unknown>;
  /** 用户在输入框选的画面风格;没选就是 null */
  lookId?: string | null;
  /** 本画布关了品牌 */
  brandOff?: boolean;
}

export function buildEcommerceSetPayload(input: EcommerceSetPayloadInput): Record<string, unknown> {
  return {
    canvasId: input.canvasId,
    productImageUrl: input.productImageUrl,
    detailImageUrls: input.detailImageUrls ?? [],
    userText: input.userText,
    model: input.model,
    overrides: input.overrides,
    // 只在真有值时带上:后端按「键在不在」区分不了,但少发无意义的 null 更干净
    ...(input.brandOff ? { brandOff: true } : {}),
    ...(input.lookId ? { lookId: input.lookId } : {}),
  };
}

/** 组装画布生成请求;「加到对话框」的参考图走 i2i 通道。 */
export function buildChatGeneratePayload(prompt: string, referenceImageUrl?: string | null): ChatGeneratePayload {
  const trimmed = prompt.trim();
  return referenceImageUrl ? { prompt: trimmed, referenceImageUrl } : { prompt: trimmed };
}
