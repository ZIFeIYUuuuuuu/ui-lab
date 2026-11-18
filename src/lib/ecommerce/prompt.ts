/**
 * 电商三 skill 的 prompt 拼装与套图清单 — 纯函数,逐行对齐生产 ecommerce_skill_service.py
 * 的 image_set / build_prompt_for(可离线单测,无 IO)。编排(锚点/生成/回调)见 ./service.ts。
 */
import {
  DEFAULT_FEATURE_TONE,
  DETAIL_INSET_SPACE,
  DETAIL_MATERIAL_LOCK,
  featureTone,
  getEcommerceSkillKb,
  isSizeTruthWhiteBgShot,
  isWhiteBgComplianceShot,
  UGC_GARMENT_NEGATIVE_EXTRA,
  type EcommerceSkillKb,
  type StylistPersona,
} from "./kb";
import { getCategorySchema, resolveFunctions, type CategorySchema } from "./category-schema";
import { lintSpecRows, readDimAxes, readSizeDims, violatesRedLine } from "./sanity-lint";
import { readConfirmedPrint, readPoints } from "./compose/compose-data";
import {
  APPLIANCE_DETAIL_PT,
  APPLIANCE_FEATURE_PT,
  APPLIANCE_SP_FILLERS,
  APPLIANCE_TYPE_LABELS,
  APPLIANCE_VENUES,
  isApplianceSkill,
  type ApplianceContext,
  type SubjectKind,
} from "./kb-appliance";
import { COMMERCIAL_BEHAVIOR_LOCK } from "./commercial-safety";

// 场景/细节/信息图兜底(generic-safe,不臆造参数)——文案逐字对齐生产
export const SCENE_A =
  "a cozy modern living room, warm afternoon light, product on a wooden surface near everyday objects";
export const SCENE_B =
  "an organized home-office desk, soft natural window light, product beside a laptop and a notebook";
export const DETAIL_PT = "the most premium-looking material, texture or craftsmanship detail of the product";

/**
 * vision 推断的使用场景 → 可安全进出图 prompt 的一句话;拿不准返回 null 让调用方落通用场景。
 *
 * ⚠️**产品图是用户可控输入**,图里印着的字会被 vision 读回来,所以它的回包等同不可信文本。
 * 这句会原样拼进出图 prompt,故封顶长度、剔掉控制字符与换行(换行能把后面的指令另起一段)。
 * 它只决定**背景长什么样**,不是印在图上的 claim —— 判错只是不贴切,不是虚假宣传,
 * 所以这里可以宽松到"拿到就用",而印字那条链一个字都不许它碰。
 */
export function readInferredScene(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const one = raw.replace(/\p{C}/gu, " ").replace(/\s+/g, " ").trim();
  return one.length >= 8 && one.length <= 200 ? one : null;
}

/** 适用场景条最多几格:横排四格已是可读极限,再多字号就掉到看不清 */
export const MAX_AUDIENCE_TAGS = 4;

/**
 * vision 推断的适用场景标签 → 可安全**印在图上**的短词。
 *
 * ⚠️与 {@link readInferredScene} 的风险等级完全不同:场景句只决定背景长什么样,判错叫不贴切;
 * 而这些标签**会印成文字**,印错就是对外的错误声明(给不防水的电子产品印「海边」)。
 * 所以它同样过确认门 —— 这里只做形状收口(长度/条数/去重/剔控制字符),
 * "能不能印"由商家在确认门里过目决定,与卖点同规。
 */
export function readAudienceTags(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item !== "string") continue;
    const tag = item.replace(/\p{C}/gu, "").replace(/\s+/g, "").trim();
    // 太长的不是"标签"是句子,印上去会被压到看不清;空的与重复的一律丢
    if (!tag || tag.length > 6 || seen.has(tag)) continue;
    seen.add(tag);
    out.push(tag);
    if (out.length >= MAX_AUDIENCE_TAGS) break;
  }
  return out;
}
export const SP_FILLERS = ["Great Value", "Quality Design", "Easy to Use", "Everyday Ready"];
export const SPEC_FILLERS = ["Premium material", "Compact design", "Easy to use", "Durable build", "Everyday ready"];
export const UGC_SHOT_LABELS: Record<string, string> = {
  mirror_selfie: "镜子自拍",
  seated_candid: "咖啡厅坐姿",
  street_wide: "0.5x 广角街拍",
  outdoor_full: "户外全身",
  indoor_high: "室内俯拍",
};

export class EcommerceSkillError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EcommerceSkillError";
  }
}

export interface SetItem {
  imageType: string;
  label: string;
  asset: "main" | "scene";
  slots: Record<string, string>;
  /**
   * 补位图:高价值槽因缺料锁定时,拿低取料槽兜到 {@link MIN_RENDERED} 张。
   *
   * ⚠️**必须是可选字段**。SetItem 是 UGC/造型师/电器四条线共用的返回类型,
   * 上一车给共用返回类型加必填 `degraded` 时非亚马逊分支漏填,当场崩了三个测试文件。
   * 只有亚马逊套图会置位,其余分支一律 undefined。
   */
  filler?: true;
}

export interface BuiltPrompt {
  prompt: string;
  negative: string;
  width: number;
  height: number;
  /** 快出五槽:width/height 是**交付规格**(genOne 按此终端重采样),不是对供应商的许愿 */
  exactSize?: boolean;
  /** 终端重采样的缩放策略:缺省=contain(白底补边,亚马逊设计稿绝不裁切);"cover"=裁切填满(UGC 照片竖版,绝不留白边) */
  exactFit?: "contain" | "cover";
}

export interface BuildContext {
  sellingPoints?: string[] | null;
  /** 每条卖点的说明(Task B,两级卖点图);按 index 与 sellingPoints 对齐,vision 一并产出 */
  pointDetails?: string[] | null;
  specs?: string[] | null;
  /** 快出模式:vision 按图**合理估计**的成对参数(label+value,值可带「约」);商家提供的同 label 覆盖它 */
  specRows?: { label: string; value: string }[] | null;
  /** vision 判定的品类 id(白名单值);确认门借它选品类 schema */
  category?: string;
  /** vision 推断的使用场景(已过 readInferredScene 清洗);只决定场景图背景,不印字 */
  scene?: string;
  /** vision 建议的适用场合标签(已过 readAudienceTags 收口);**要印在图上**,须经确认门 */
  audience?: string[];
  /** 快出模式适用性:这件产品「打开/使用中」状态图是否合理(项链 false、收纳箱 true) */
  stateSensible?: boolean;
  /** 快出模式适用性:顺序使用步骤图是否合理(本期不排步骤图,先采集供 Phase 2) */
  stepsSensible?: boolean;
  /** 快出模式第 5 张变体选型(白名单 wearing|stacked|held|in-use|interior|detail;白名单外丢弃) */
  variantHint?: string;
  /** 交付命名用的中文品名(2-6 字,vision 看图给;解析层截 12 兜异常);缺省=命名省略品名 */
  productNoun?: string;
}

export type Overrides = Record<string, unknown>;

/** {name} 槽位渲染。未提供的槽保留原样(与 Python .format 缺参会抛不同——调用方保证槽全,余下 {x} 原样即可见) */
function fillTemplate(template: string, slots: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (raw, key: string) => (key in slots ? slots[key] : raw));
}

function requireKb(skillId: string): EcommerceSkillKb {
  const kb = getEcommerceSkillKb(skillId);
  if (!kb) throw new EcommerceSkillError(`skill 不由电商 KB 管理: ${skillId}`);
  return kb;
}

function str(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value : undefined;
}

/** 有序返回整套图清单:亚马逊最多 9(缺料兜底 6)/ UGC 5 / 模特 5 方案。 */
// 电商出图确认门策略:一律设门,无豁免(07-21 老板定版:单图白底主图也要给用户反应时间,
// 原「标准快出」豁免撤销——误判代价不对称,错烧积分不可逆,多一次确认只是一句话)。
/** 该电商技能出图前是否需要"先出方案 + 打字确认"。参数保留作未来分策略口子。 */
export function ecommerceRequiresConfirm(_skillId: string, _total: number): boolean {
  return true;
}

/** 锁定槽:缺输入不生成(不进清单=不计费),ask 告诉用户补什么能解锁 */
export interface LockedSlot {
  imageType: string;
  label: string;
  ask: string;
}

/**
 * 降级槽:输入不够,槽位**照生成照收费**,但交付的不是本来那张。
 *
 * 与 LockedSlot 的分工:锁定=不生成不收费(缺卖点/缺状态照),降级=生成了但换了一张
 * (缺尺寸→手持比例、缺参数→多角度)。先前降级是**静默**的,客户拿到手不知道
 * 「补两个数就能换成尺寸标注图」——本类型存在的唯一理由就是把这句话说出来。
 */
export interface DegradeHint {
  slot: "S6" | "S7";
  /** 本来该出的那张 */
  from: string;
  /** 实际出的那张 */
  to: string;
  /** 补什么能升级回去 */
  ask: string;
}

export interface AmazonSetPlan {
  items: SetItem[];
  locked: LockedSlot[];
  /** 静默降级的槽位;空数组=输入齐全,没有降级发生 */
  degraded: DegradeHint[];
  /**
   * 这批照片实际怎么分的。**确认门必须照它回显** —— 印一句写死的"第1张→功能状态"
   * 在分类生效时就是假话,而商家正是照着那句话去调照片顺序的。
   */
  photoAllocation: PhotoAssignment;
}

const POINT_ASK = "补一句卖点(写数值更可信,如「保温12小时」),直接打字即可";
const SPEC_ASK = "补几条可量化的参数(容量/重量/材质等),量化参数栏就能出";
const DIMS_ASK = "补高度与直径/宽度(写进参数即可),手持比例就能升级成尺寸标注图";
/** 适用场景条的 ask:它印在图上,所以必须是商家过目过的;AI 只负责先给建议 */
const AUDIENCE_ASK = "说说它适合什么场合(如「通勤 / 健身房 / 自驾」),确认后会印成一条适用场景带";
/**
 * 步骤图的 ask。**必须说清要几张、按什么顺序** —— 说「发几张使用照」是开放式提问,
 * 商家发两张我们也认不出该怎么排,那就是又一条兑现不了的话术。
 */
const STEPS_ASK = "再发 3 张按顺序的使用照(如 拧开 → 装水 → 拧紧),手机拍即可;不足 3 张这张不出";

/**
 * 功能图的有界 ask。**必须把候选名报出来** —— 说「补几条功能」是开放式提问,
 * 商家答什么我们都认不出来(判据是候选表里的语素),那就是又一条兑现不了的话术。
 * 品类说不出候选时如实说不出,不假装能解锁。
 */
function functionAsk(schema: CategorySchema): string {
  const names = (schema.functionCandidates ?? []).map((f) => f.label);
  return names.length
    ? `说说它有哪几项(在下面**点一下**即可):${names.join(" / ")} —— 点了哪几条就印哪几条,不点的一条都不印`
    : "这类产品我们没有把握的功能清单,功能图本次不出(说个品类我们再看)";
}
/** 有真机照片当参考时的状态描述:照片即事实,不再靠品类经验编状态 */
const STATE_FROM_PHOTO =
  "in exactly the state shown in the reference image (a real photo of this product provided by the seller), " +
  "recreated as clean professional studio photography";

/**
 * P2 照片池分配(固定且在确认门里如实展示):第 1 张→功能状态参考(并解锁任意品类的该槽),
 * 第 2-3 张→**细节图**插图(v2 前贴主体展示,该槽已撤出默认集),
 * 第 4-6 张→**使用步骤** 1/2/3(不足 3 张该槽锁定);多余的不用。
 * 顺序写死换来的是**确定性**——用户在门里看到分配、不满意换顺序重发即可,
 * 比让模型猜"哪张是开盖照"诚实。
 * ⚠️这段分配与 `ecommerce-plan-text.ts` 的 `photoAllocationLine` 一一对应,改一边必须改另一边。
 */
/**
 * 照片池容量。**这是这个数字的唯一出处,三个消费方都引它。**
 *
 * ⭐⭐⭐ 它存过三份:规划侧、route、以及**客户端累计补充照那一行**。加步骤图时我把前两份
 * 提到了 6、还写了"两边必须同数"的注释,却漏了第三份 —— 客户端仍卡在 5。
 * 后果:商家老老实实发满 6 张,客户端**默默丢掉第 6 张**,池子只剩位置 0-4,
 * 而步骤图要的是位置 3/4/5 → 永远缺一个 → **步骤图在真实路径上根本开不了**,
 * 且全链路零告警(真机实测,用户自己发现的)。
 *
 * 注释写"必须同数"救不了这种事 —— 注释不会在第三份副本出现时提醒任何人。
 * 收成一处之后,漏改这件事**不再可能发生**。
 *
 * 位置分配(与 `photoAllocationLine` 一一对应):
 * 第 1 张→功能状态参考,第 2-3 张→细节图插图,第 4-6 张→使用步骤 1/2/3。
 */
export const DETAIL_POOL_MAX = 6;

function readDetailImages(ov: Overrides): string[] {
  return readPoints(ov.detail_images).slice(0, DETAIL_POOL_MAX);
}

/** 照片在套图里的角色。**值域只此三个**,vision 回别的一律作废。 */
export type PhotoRole = "state" | "detail" | "step";
const ROLES: readonly string[] = ["state", "detail", "step"];

/**
 * vision 回包 → 干净的角色数组;拿不准返回 null 让调用方落位置分配。
 *
 * 大小写/空白容错,但**值域严格** —— 模型回一个 "banana" 就整份作废,
 * 而不是把它当 detail 混进去。半份可信的分类比没有分类更危险。
 */
export function readPhotoRoles(raw: unknown): PhotoRole[] | null {
  if (!Array.isArray(raw) || !raw.length) return null;
  const out: PhotoRole[] = [];
  for (const item of raw) {
    if (typeof item !== "string") return null;
    const role = item.trim().toLowerCase();
    if (!ROLES.includes(role)) return null;
    out.push(role as PhotoRole);
  }
  return out;
}

export interface PhotoAssignment {
  /** 功能状态参考图的下标;分类里没有 state 就是 undefined(该槽空着,绝不拿别的顶包) */
  state?: number;
  /** 细节图插图下标(≤2) */
  insets: number[];
  /** 使用步骤下标(恰 3 张或空);**按上传顺序**,不由模型排 */
  steps: number[];
  /** 是否真按内容分的。false=落回位置分配,确认门必须如实说 */
  classified: boolean;
}

/** 位置分配:改造前的行为,逐字保留。第1张→状态,第2-3张→插图,第4-6张→步骤。 */
function byPosition(total: number): PhotoAssignment {
  const idx = Array.from({ length: total }, (_, i) => i);
  const steps = idx.filter((i) => i >= 3 && i <= 5);
  return {
    ...(total > 0 ? { state: 0 } : {}),
    insets: idx.filter((i) => i === 1 || i === 2),
    steps: steps.length >= 3 ? steps : [],
    classified: false,
  };
}

/**
 * 照片 → 槽位分配。**有分类按内容分,没有就按位置兜底。**
 *
 * ⭐ 分类只判**类别**,不判**时序**:步骤的先后一律按上传顺序(数组下标升序)。
 * 模型认得出"这三张是使用步骤",但"车篷收起/半开/全开"谁先谁后它未必排得准 ——
 * 把它擅长的(认内容)和不擅长的(排时序)分开,比让它一起做更稳。
 *
 * ⭐ 分类长度与照片数对不上 ⇒ **整份作废**落位置分配。半份分类会让一部分照片
 * 按内容走、另一部分按位置走,出了错根本查不出是哪条路径干的。
 *
 * ⭐ 没判出 state ⇒ 该槽**空着**,绝不拿细节照顶包 —— 顶包就是把轮子特写当开盖照,
 * 而这张是要拿去当 i2i 参考的,错了整张功能状态图都错。
 */
export function assignPhotoRoles(total: number, roles?: unknown): PhotoAssignment {
  const parsed = readPhotoRoles(roles);
  if (!parsed || parsed.length !== total) return byPosition(total);
  const pick = (role: PhotoRole) => parsed.map((r, i) => (r === role ? i : -1)).filter((i) => i >= 0);
  const steps = pick("step").slice(0, 3);
  return {
    ...(pick("state").length ? { state: pick("state")[0] } : {}),
    insets: pick("detail").slice(0, 2),
    steps: steps.length >= 3 ? steps : [],
    classified: true,
  };
}
/** 卖点图B的默认细节焦点:与A(最显眼的细节)错开,两张不重样 */
export const FEATURE_DETAIL_B =
  "a second distinctive functional detail of the product, different from the most prominent one";

/**
 * 细节图的默认焦点。**必须与两张卖点图都不同**——三张都是特写,共用焦点等于花三次钱买同一张。
 * A 拍最显眼的(DETAIL_PT)、B 拍第二个功能细节(FEATURE_DETAIL_B),这张拍"买之前想凑近看的地方"。
 * 有实拍照时它还会叠插图,那时真实性由照片保证,这句只决定底图。
 */
export const DETAIL_SHOT_PT =
  "the part a buyer would want to inspect up close before buying — the seam, closure, coating or joint";

/**
 * 这个细节焦点是不是"我们自己填的兜底"(而非商家/调用方指定的)。
 * 判据单点:品类自适应只许改我们的兜底,绝不能覆盖用户指名要拍的地方。
 * 新增任何默认焦点常量都必须登记到这里,否则电器自适应会对它静默失效。
 */
function isDefaultDetailFocus(detail: string): boolean {
  return detail === DETAIL_PT || detail === DETAIL_SHOT_PT;
}

/**
 * 缺料兜底张数(用户 2026-08-15 拍板)。
 *
 * v2 撤掉了主体展示/场景图B、新增细节图,而新增的槽全是要料的 ⇒ 裸输入真内容只剩 5 张。
 * 这条地板把它兜回 6,补位图进 items ⇒ 照常计费(与改造前裸输入出 6 张收 6 张的钱一致,
 * 不是新收费),确认门与交付 warnings 两处都必须点名它。
 *
 * ⚠️**它只是一条地板,不是"谁都不变差"的保证**。撤掉两张换角度图、加回一张细节图,
 * 净张数 -1:给了部分料的商家实际是 7→6 / 8→7 / 9→8。被兜住的只有"什么都不给"那一档。
 * 少掉的那张是信息增量最低的换角度图、且少收一张的钱,这是本次重排有意的取舍,
 * 但别把这条地板读成"张数只增不减"。
 */
export const MIN_RENDERED = 6;

/**
 * 缺料补位图:高价值槽全锁死时顶上来的那张,让交付不低于 {@link MIN_RENDERED}。
 *
 * 只有一张,因为基础集恒渲染 5 张(主图/S6/S7/场景图/细节图),最多只差 1 张。
 * 先前写成一个三项的池子(主体展示→第二张场景→多角度)带去重键 —— 后两项**当前完全不可达**,
 * 而不可达的分支只能靠合成数组去测,等于"自己测自己",会安静腐坏(对抗审查实证:
 * 把去重那行改成恒不去重,全套测试照样绿)。故裁到只留真正会用到的这一张。
 *
 * 🚧 v2 第 3 档把 S6 并进构造图、并新增步骤图/适用场景条之后,恒渲染只剩 4 张,
 * 那时才需要第二张补位。**加第二张时若它带场景,必须读 `schema.sceneBank?.sceneB`
 * 而不是写死 `SCENE_B`** —— 否则给行李箱补位会把 24 寸箱摆回 home-office desk,
 * 正是 §③ 花一整车修掉的那个 bug 从补位这条新路流回来。
 */
const HERO_FILLER: SetItem = { imageType: "hero", label: "主体展示", asset: "scene", slots: {}, filler: true };

/**
 * 第二张补位。**这一档才真正可达** —— 上一档我把它裁掉并留了句 🚧:
 * 「第 3 档把 S6/S7 并进构造图后恒渲染只剩 4 张,那时才需要它」。现在就是那时候。
 *
 * ⚠️ 它带场景,所以**必须读品类场景库**而不是写死 `SCENE_B`:否则给行李箱补位会把
 * 24 寸箱摆回 home-office desk —— §③ 花一整车修掉的 bug 从补位这条新路流回来。
 */
function sceneFiller(ov: Overrides, schema: CategorySchema): SetItem {
  return {
    imageType: "lifestyle",
    label: "场景图B",
    asset: "scene",
    slots: { scene: str(ov.scene_b) ?? schema.sceneBank?.sceneB ?? SCENE_B },
    filler: true,
  };
}

/** 去重键 = 图型 + 场景。两张 lifestyle 场景不同不算重复,两张 multiangle 才算。 */
const fillerKey = (i: SetItem): string => `${i.imageType}|${i.slots.scene ?? ""}`;

/** 不足 min 张时按序补通用展示图;够数一张不补,池子见底就交付现有张数。 */
export function padToMinimum(items: SetItem[], min: number, pool: SetItem[] = [HERO_FILLER]): SetItem[] {
  const out = [...items];
  const seen = new Set(out.map(fillerKey));
  for (const filler of pool) {
    if (out.length >= min) break;
    if (seen.has(fillerKey(filler))) continue;
    seen.add(fillerKey(filler));
    out.push(filler);
  }
  return out;
}

/**
 * 亚马逊套图规划(spec §1 + v2 重排)— 输入决定哪些槽渲染、哪些锁定。
 *
 * **v2 默认集(最多 9 张,按此顺序)**:主图 / 卖点图A・B(有卖点才开) /
 * 功能图(商家原文提到品类候选里的功能才开) / 功能状态(品类有把握或有实拍照才开) /
 * 量化参数栏(参数≥4,否则降参数表,再降多角度) /
 * 尺寸标注(有高+径,否则降手持比例) / 场景图 / 细节图。
 * 相对 v1 撤掉了「主体展示」与第二张场景(两张都是同一件产品换角度/换背景,信息增量最低);
 * 主体展示转入 {@link HERO_FILLER} 当缺料补位,第二张场景直接不出。
 * 新增的「细节图」模板早就在,只是从没进过套图;「功能图」是第 1 档新建的槽。
 * 构造图/步骤图/适用场景条见 v2 计划第 2-3 档,尚未实现。
 *
 * 两条钱相关的构造性保证(都不碰计费代码,路由按 `items.length` 预扣):
 * - 锁定槽**不进 items** ⇒ 零扣费;
 * - 补位槽**进 items** ⇒ 照常收费,故确认门必须在**确认之前**点名它们。
 *
 * 参数一律先过物理自洽 lint——规划和印字必须看同一份数据,否则会出现
 * 「按 4 行开了参数栏、印字时剔到 3 行」的自相矛盾。
 */
export function planAmazonSet(overrides?: Overrides): AmazonSetPlan {
  const ov = overrides ?? {};
  const confirmed = readConfirmedPrint(ov);
  const schema = getCategorySchema(confirmed?.category ?? (typeof ov.category === "string" ? ov.category : undefined));
  // 与印字侧同一口径:留着 __ 占位符的卖点不算数(cleanPoints/lintSpecRows 的 R2 规则)
  const points = (confirmed?.points ?? []).map((p) => p.trim()).filter((p) => p && !p.includes("__"));
  const specs = lintSpecRows(schema.id, confirmed?.specs ?? []).kept;

  const items: SetItem[] = [];
  const locked: LockedSlot[] = [];
  const degraded: DegradeHint[] = [];

  items.push({ imageType: "main", label: "主图", asset: "main", slots: {} });
  // 插图吃照片池第 2-3 张(第 1 张归 S5);真机照当插图=信任锚,画质差点也值。
  // v2 起贴在**细节图**上(原贴主体展示):主体展示撤出默认集后,实拍照会失去唯一出口,
  // 而细节图本就该给人看真东西——真照片比生成的更可信。
  // 照片分配:优先按 vision 判出的内容分,拿不到分类就落位置(见 assignPhotoRoles)。
  // 分类结果随 confirmed_print 往返 ⇒ **生成侧绝不重判**,否则「确认的方案=生成的方案」就破了。
  const photos = readDetailImages(ov);
  const assign = assignPhotoRoles(photos.length, confirmed?.photoRoles);
  const insetRefs = assign.insets;

  // 卖点图**只留一张**(v2 第 3 档)。两张 A/B 是九槽里**唯一真正重复的图型** ——
  // 同形态、同信息类,拿两个位子讲同一件事;而位子还欠着步骤图与适用场景条。
  // 这条线的信条是「一图一类客户还不知道的信息」,重复的那张就是该让位的那张。
  const tone = str(ov.feature_theme) ?? DEFAULT_FEATURE_TONE;
  if (points[0]) {
    items.push({
      imageType: "feature",
      label: "卖点图",
      asset: "scene",
      slots: { detail: str(ov.detail) ?? DETAIL_PT, point_index: "0", theme: tone },
    });
  } else {
    locked.push({ imageType: "feature", label: "卖点图", ask: POINT_ASK });
  }

  // 功能图:只认商家原文里确认到、且在品类候选表里真实存在的功能。
  // 一条都没有 ⇒ 锁定(不进 items ⇒ 零扣费),绝不编一条"防漏"出来凑一张图。
  const functions = resolveFunctions(schema.id, confirmed?.functions ?? []);
  if (functions.length) {
    items.push({ imageType: "functions", label: "功能图", asset: "scene", slots: {} });
  } else {
    locked.push({ imageType: "functions", label: "功能图", ask: functionAsk(schema) });
  }

  // 有真机照:任何品类都解锁,且照片优先于品类经验(照片是这件产品的事实)。
  // 取哪一张由 assignPhotoRoles 定 —— 分类判出 state 就用那张,没分类就用第 1 张。
  if (assign.state !== undefined && photos[assign.state]) {
    items.push({
      imageType: "state",
      label: "功能状态",
      asset: "scene",
      slots: { state: STATE_FROM_PHOTO, ref_index: String(assign.state) },
    });
  } else if (schema.statePrompt) {
    items.push({ imageType: "state", label: "功能状态", asset: "scene", slots: { state: schema.statePrompt } });
  } else {
    locked.push({ imageType: "state", label: "功能状态", ask: schema.stateAsk });
  }

  // 构造图(v2 第 3 档):把 v1 的「量化参数栏 / 参数信息图 / 尺寸标注」**三张并成一张**。
  // 三者本来就是同一类信息——印在图上的硬规格;各占一个图位是拿三个位子讲同一件事。
  // 省下的两格给步骤图与适用场景条。
  // 一条参数都没有 ⇒ 降多角度(和从前一样如实报降级);有参数就出,有尺寸再叠标注线。
  // 门里判「有没有尺寸」必须与合成侧同源:旧 readSizeDims(高+径/宽独立行)之外,
  // 组合值 长×宽×高 也算有尺寸(readDimAxes),否则会对着一张真画了三轴线的图报「缺尺寸」。
  const hasDims = Boolean(readSizeDims(specs)) || readDimAxes(specs).length >= 2;
  items.push(
    specs.length >= 1
      ? { imageType: "structure", label: "构造图", asset: "scene", slots: {} }
      : { imageType: "multiangle", label: "多角度展示", asset: "scene", slots: {} }
  );
  if (specs.length === 0) {
    degraded.push({ slot: "S6", from: "构造图", to: "多角度展示", ask: SPEC_ASK });
  } else if (!hasDims) {
    // 有参数没尺寸:图照出,但**少了标注线**这件事要说 —— 补两个数就能多拿一层信息
    degraded.push({ slot: "S7", from: "构造图(带尺寸标注)", to: "构造图(仅规格卡)", ask: DIMS_ASK });
  }

  // 默认场景跟着品类走(spec §③):行李箱这类大件放桌面会当场毁掉尺度可信度。
  // 用户 overrides 自带的场景永远优先,与 appliance 先例同规。
  const bank = schema.sceneBank;
  // 场景优先级:用户显式给的 > 品类场景库(人工校过的) > vision 按这件商品推的 > 通用兜底。
  // 推断排在品类库之后:drinkware/luggage 那两条是标定过的,别让推断把它们换掉;
  // 而**其余一切品类**先前恒落 SCENE_A(客厅木桌)—— 婴儿车、咖啡机、帐篷全摆木桌上,
  // 这才是推断真正要救的那一大片。
  items.push({
    imageType: "lifestyle",
    label: "场景图",
    asset: "scene",
    slots: { scene: str(ov.scene_a) ?? bank?.sceneA ?? readInferredScene(confirmed?.scene) ?? SCENE_A },
  });

  // 使用步骤图(⑥,v2 第 3 档):让买家看到"很简单,我能用"。
  //
  // ⭐**它是 3 张有序实拍照拼一张,不是让模型画三格漫画** —— 模型画连续三帧的同一件产品必飘,
  // 三格里会出现三件长得不一样的货,而"步骤"这件事恰恰要求三格是同一件东西的同一次操作。
  // 取哪三张由 assignPhotoRoles 定(分类优先、位置兜底),**先后一律按上传顺序**;
  // 不足 3 张就锁定,绝不拿两张凑一套"步骤"。
  if (assign.steps.length >= 3) {
    items.push({
      imageType: "steps",
      label: "使用步骤",
      asset: "scene",
      slots: { step_refs: assign.steps.join(",") },
    });
  } else {
    locked.push({ imageType: "steps", label: "使用步骤", ask: STEPS_ASK });
  }

  // 适用场景条(⑧,v2 第 3 档):告诉买家"什么场合用得上"。
  // 料来自 vision 推断 + 商家在确认门过目 —— 它**印在图上**,所以走与卖点同一条铁律:
  // 门里没回显过的一个字都不印。没确认到标签 ⇒ 锁定(不进 items ⇒ 零扣费)。
  const audience = readAudienceTags(confirmed?.audience);
  if (audience.length) {
    items.push({ imageType: "audience", label: "适用场景", asset: "scene", slots: {} });
  } else {
    locked.push({ imageType: "audience", label: "适用场景", ask: AUDIENCE_ASK });
  }

  // 细节图:模板与单张入口早就在,只是从没进过套图。恒渲染——焦点兜底不依赖任何商家输入,
  // 有实拍照时再叠上去。它是裸输入下仅有的 5 张真内容之一,锁定它会把兜底张数再打掉一张。
  items.push({
    imageType: "detail",
    label: "细节图",
    asset: "scene",
    slots: {
      detail: DETAIL_SHOT_PT,
      ...(insetRefs.length ? { inset_refs: insetRefs.join(",") } : {}),
    },
  });

  // 缺料兜底:撤掉主体展示/场景图B 后裸输入只剩 5 张,补一张兜回 6(用户 08-15 拍板)
  // 并掉两槽后恒渲染只剩 4 张 ⇒ 最多要补 2 张,故池子这一档起有两项
  return {
    items: padToMinimum(items, MIN_RENDERED, [HERO_FILLER, sceneFiller(ov, schema)]),
    locked,
    degraded,
    photoAllocation: assign,
  };
}

// ============================== 快出模式(2026-08-19 用户拍板) ==============================

/**
 * 所有设计简报共用的收尾:产品一致性 + 文字质量 + 排版护栏 + 红线负词(认证/绝对化/商标/水印)。
 * 排版护栏是 2026-08-19 对标复盘的 P0:真机杯碟组标题贴边被裁成 "ELEGANT GOLD TR|" ——
 * 直出模型默认会把大标题顶满画布,必须在简报里显式要求安全边距+缩字排印。
 */
const FAST_BRIEF_TAIL =
  "Keep the product EXACTLY as shown in the reference image — same colors, proportions, details and logo placement. " +
  "All text in clear, correct English with no spelling errors. " +
  "Every piece of text must sit fully inside the canvas with a safe margin of at least 5% on all four sides — " +
  "never let a headline or label touch or run past the edge; shrink the type to fit instead of clipping. " +
  // 负词与 sanity-lint 确定性词表对齐(对抗审查:被红线剔掉的卖点会经「补齐」指令让模型重编,
  // 尾部负词是最后一道闸,不能比词表窄)。认证 2026-08-20 拍板放开:从「禁印」改「禁编」——
  // 给了/可见的可印,凭空造仍禁(编造侧红线「估值可以、背书不能凭空造」不变)。
  "Never invent certification or standard marks — print a certification only if it appears in the data given " +
  "above or is clearly visible on the product itself. " +
  "No guarantees, no superlatives, no third-party brand names or logos, no watermark. " +
  // 方版铁律(降频层):网关偶发不跟随方形参考、回落自家横版档 → normalizeImageToSize(contain) 静默垫白成方壳。
  // 两设计槽 feature(卖点海报)/structure(规格表)共用本尾,一处覆盖;兜底靠 genOne 源比例闸(见 image-qc.aspectDrift)。
  // FAST_PHOTO_TAIL(照片槽)不加此句——**不是**因为"照片槽走 cover 不进闸"(amazon 的 detail 变体照片槽
  // exactFit=undefined,照样进 genOne 源比例闸);真因是**照片槽禁灌设计版式词**(edge-to-edge/canvas 会诱导
  // 往照片里加版面)。照片槽的方版由 genOne 的 SQUARE_STRENGTHEN(纯画幅、无设计词)在重出时兜,不靠简报尾。
  "Square 1:1 format: the layout must fill the entire square canvas edge to edge — no letterboxing, no outer white margin or mat.";

/**
 * 变体槽(佩戴/收纳/手持/细节)是**纯照片**简报——排版护栏那 8 个文字类词
 * (text/headline/label/type…)会诱导模型往照片里加字(对抗审查确认),照片收尾单开一份。
 */
const FAST_PHOTO_TAIL =
  "Keep the product EXACTLY as shown in the reference image — same colors, proportions, details and logo placement. " +
  "Pure photography: no text, captions, watermarks or graphic overlays, no third-party brand elements.";

/**
 * 大物件车②:场景图比例锚。大件买家最怕「真实尺寸/放不放得下」,而规格表的数字标注
 * 解决不了「感觉」——尺寸感要靠场景里的天然参照物(人/门框/台面)。条件判断交给模型
 * (它看得见参考图),与「槽位适用性 vision 判」的既定架构同向;小物件按句面自然不触发。
 * 拼在出图 prompt 末尾而非 scene 槽里:scene 是去重键(图型+场景),不许被指令文本污染。
 */
// ⚠️「large floor-standing / large」限定词是终审咬出来的:裸写 "appliance" 会命中本仓
// subjectKind="appliance" 那类**台面小电器**(电水壶/搅拌机),给它们硬塞人物参照=误伤整个品类。
const LIFESTYLE_SCALE_ANCHOR =
  " If the product is a large floor-standing item (large furniture, large appliances, fitness or play equipment), " +
  "include a natural scale reference — a person naturally using it, or a doorway / counter nearby — so its true " +
  "size reads clearly; any person shown must be in safe, age-appropriate use (children on play equipment must be " +
  "playing safely, never standing on rails or top edges).";

/** 变体白名单 → 简报正文。白名单外/缺省由调用方兜底成 detail。 */
const FAST_VARIANT_BRIEFS: Record<string, { label: string; body: string }> = {
  wearing: {
    label: "佩戴图",
    body:
      "Editorial lifestyle photo of an elegant model wearing this product naturally on the body/neck/wrist as appropriate, " +
      "soft studio light, shallow depth of field, skin tones warm and true. " +
      COMMERCIAL_BEHAVIOR_LOCK,
  },
  stacked: {
    label: "收纳场景",
    body:
      "Real-home scene showing MULTIPLE units of this product neatly stacked / organized together, " +
      "demonstrating space-saving and tidiness, natural window light.",
  },
  held: {
    label: "手持特写",
    // handfix-20260825:落地灯断臂事故根治。裸写「hand holding it」对大件物理不可满足
    // (灯站在地上 vs 手举着它),模型折中出凭空一只手。改成:小件握持、大件就地操作(自适应),
    // 且手必须属于部分可见的人(袖/肩/身体入画),解剖完整、整手在画内。约束语汇沿用 AMAZON_HANDSCALE。
    body:
      "A natural adult hand interacting with this product in a daily-use setting — held at natural size if it is small " +
      "enough to lift comfortably in one hand, otherwise a hand naturally using or adjusting it where it is operated. " +
      "The hand belongs to a partially visible person: a sleeved arm, shoulder or part of the body enters the frame " +
      "naturally — never a bare disembodied arm floating in mid-air. Realistic hand anatomy with complete fingers, " +
      "the whole hand fully inside the frame, conveying true scale and grip comfort, clean background, soft light. " +
      COMMERCIAL_BEHAVIOR_LOCK,
  },
  // 大物件车:原四选一对冰箱/游乐设施是空集(手持冰箱=事故图,微距=大件最弱镜头)。
  // in-use 兼职把「人」当诚实比例尺;儿童安全姿态(⑤)写死在简报里,不赌模型自觉。
  "in-use": {
    label: "真人使用图",
    body:
      "Editorial photo of a real person naturally using this product at its TRUE physical scale in its intended " +
      "environment — the person is an honest size reference. Safe, age-appropriate use only (children on play " +
      "equipment must be playing safely, never standing on rails or top edges), relaxed natural posture, warm daylight. " +
      COMMERCIAL_BEHAVIOR_LOCK,
  },
  interior: {
    label: "内部展示图",
    body:
      "Straight-on photo of this product shown OPEN (door, lid or panels open) revealing the interior layout and " +
      "storage capacity, neatly organized realistic contents inside, bright even lighting, crisp catalog quality.",
  },
  detail: {
    label: "细节图",
    body:
      "Macro close-up photography of this product's key craftsmanship details (seams, texture, closure, finish), " +
      `extremely sharp, premium commercial quality. ${DETAIL_MATERIAL_LOCK}`,
  },
};

// handfix-20260825:计划层把「画面里有人」的变体打 slots.hands,供 service 人手闸只咬带标槽。
// held(手部特写)/wearing(模特佩戴)/in-use(真人使用)三者都出人;stacked/interior/detail 无人不打。
// ⚠️只许 Set.has(已过 hasOwnProperty 兜底的 resolvedKey)——裸对象下标会命中原型链(见下方 push 注释)。
const HAND_VARIANTS = new Set(["held", "wearing", "in-use"]);

/** 简报文本清洗:文案要进出图 prompt,引号会破坏简报里的引用跨度、换行会断版式指令 */
function briefText(raw: string): string {
  return raw.replace(/["\n\r]+/g, " ").trim();
}

/**
 * 交付命名(2026-08-20 用户定格式):原图千奇百怪,交付物必须统一「亚马逊{图型}-{内容}」。
 * 例:亚马逊主图-纯白底鼠标 / 亚马逊场景图-桌面鼠标 / 亚马逊信息图-产品卖点 /
 *     亚马逊规格图-尺寸参数 / 亚马逊场景图-握持鼠标。
 * 同名三用:asset title(画布卡片头)+ 完成消息清单 + 下载文件名,单一事实源。
 * 品名/场合词都可能缺(vision 失败=太空舱那次的真实形状),缺了就省略或用族兜底词,绝不出现 undefined。
 */
export function fastDisplayName(
  imageType: string,
  confirmed: ReturnType<typeof readConfirmedPrint>
): string {
  const noun = briefText(confirmed?.productNoun ?? "").slice(0, 12);
  if (imageType === "main") return `亚马逊主图-纯白底${noun}`;
  if (imageType === "lifestyle") {
    const occ = briefText(confirmed?.audience?.[0] ?? "");
    return occ || noun ? `亚马逊场景图-${occ}${noun}` : "亚马逊场景图-使用场景";
  }
  if (imageType === "feature") return "亚马逊信息图-产品卖点";
  if (imageType === "structure") return "亚马逊规格图-尺寸参数";
  // 第 5 槽按变体族命名:真人/场景类归「场景图」,内部/微距归「细节图」
  const v = confirmed?.variantType ?? "";
  if (v === "wearing") return `亚马逊场景图-佩戴${noun || "展示"}`;
  if (v === "stacked") return `亚马逊场景图-收纳${noun || "陈列"}`;
  if (v === "held") return `亚马逊场景图-握持${noun || "特写"}`;
  if (v === "in-use") return `亚马逊场景图-真人使用${noun}`;
  if (v === "interior") return "亚马逊细节图-内部展示";
  return "亚马逊细节图-工艺特写";
}

/**
 * 三张信息密集槽的「设计简报」——整张设计稿(照片+版式+图标+文字)由模型一次画完。
 * 编造好的文案/参数**逐条嵌进 prompt**(嵌不进去=直出的图没有信息量,测试有字符串断言站岗)。
 *
 * 红线在**这里再兜一遍**(不止 plan-preview 那次):confirmed_print 经过客户端往返,
 * 直接 POST 的调用方可以塞任何字 —— 消费点自卫,别信上一跳(对抗审查:过滤装在上游一跳=白装)。
 * 卖点封顶 4 条与 SVG 侧 MAX_POINTS 同数:门里回显 4 条,简报也只印 4 条。
 */
function buildFastBrief(
  kind: "poster" | "specsheet",
  confirmed: ReturnType<typeof readConfirmedPrint>
): string {
  const rawPoints = confirmed?.points ?? [];
  const rawDetails = confirmed?.pointDetails ?? [];
  // 成对滤红线再封顶(先 zip:单滤一半就是错位)
  const pairs = rawPoints
    .map((p, i) => ({ p: briefText(p ?? ""), d: briefText(rawDetails[i] ?? "") }))
    .filter((x) => x.p && !violatesRedLine(x.p) && !violatesRedLine(x.d))
    .slice(0, 4);
  if (kind === "poster") {
    // P0-1 空壳自救:卖点没到达(vision 失败/直接 POST 缺字段)时,旧版印死"MADE SIMPLE"
    // 通栏空壳(真机鼠标组实锤)。改为让模型**看参考图自行提炼**——与「大胆编造」同向,
    // 红线仍由尾部负词兜住;给了卖点则仍逐条按给的印(商家确认过的不许被自由发挥顶掉)。
    // 结构(对抗审查两条收敛):①标题独占首条、其说明进副行——首条不再在徽章里重复出现,
    // 不然 4 条名额被吃掉一个;②徽章目标数「4」只报一次——先说 N 再说补到 4,模型按先见的数排。
    const rest = pairs.slice(1);
    const badges = rest.map((x) => (x.d ? `"${x.p}" — ${x.d}` : `"${x.p}"`)).join("; ");
    const content = pairs.length
      ? `Bold headline "${pairs[0].p.toUpperCase()}" at the top` +
        (pairs[0].d ? ` with supporting line "${pairs[0].d}"` : "") +
        ". Below it, 4 icon badge callouts, each with its one-line caption" +
        (badges ? ` — use these: ${badges}` : "") +
        "; derive the rest from the reference image. "
      : "Study the reference image and derive the product's 4 strongest selling points yourself. " +
        "Print a bold 3-5 word benefit headline at the top and 4 icon badge callouts below, each with a one-line caption. ";
    return (
      "Design a premium Amazon listing infographic poster (flat editorial layout, not a plain photo). " +
      "Full-bleed square composition — the design fills the entire canvas edge to edge, no small white card floating in empty space. " +
      content +
      "Large hero shot of the product covering roughly half the canvas, plus a 2x2 grid of close-up feature crops. " +
      "Theme and accent color family sampled from the product's own colorway — a dark product gets a dark premium panel, a light product a light one. " +
      FAST_BRIEF_TAIL
    );
  }
  // specsheet:规格表 —— 6-8 行密度 + 多视图三轴标注 + 底部图标摘要条 + 容量参照。
  // P1-3 对标复盘:真机 4-5 行 vs Lovart 8 行+摘要条,信息密度是「粗糙感」主因之一。
  // 行级红线自卫同上;缺行让模型按图合理估计补满(大胆编造决策的延伸)。
  // 行数封顶 8:简报口径就是「6 to 8 rows in total」,不封顶时 20+ 行会原样灌进简报自相矛盾
  // (对抗审查实测;SVG 兜底路径同思路封 6)。红线行过滤在封顶**前**——占位不给违规行留。
  const rows = (confirmed?.specs ?? [])
    .filter((r) => !violatesRedLine(r.label ?? "") && !violatesRedLine(r.value ?? ""))
    .slice(0, 8);
  const specLines = rows.map((r) => `${briefText(r.label)}: ${briefText(r.value)}`).join("; ");
  const axes = readDimAxes(rows);
  // 轴标注转英文:axes.text 带死中文前缀「长/宽/高」(与 SVG 渲染器共用),而直出简报
  // 全英文出图(模型画中文字形必错=乱码闸必咬)。轴字母映射 + 剥前缀,数值单位原样保留。
  const AXIS_EN: Record<string, string> = { h: "L", d: "W", v: "H" };
  const dimCallouts = axes
    .map((a) => `${AXIS_EN[a.axis] ?? ""} ${a.text.replace(/^[^0-9.]+/, "")}`.trim())
    .join(", ");
  const dimText = axes.length
    ? `Show the product from front and side views with clean dimension arrows and callouts for ${dimCallouts}. `
    : "Show the product from front and side views with clean dimension arrows and W×D×H callouts using plausible estimated sizes. ";
  return (
    'Design an Amazon product information sheet titled "PRODUCT INFORMATION" (flat editorial spec-sheet layout). ' +
    (specLines ? `Include these specifications: ${specLines}. ` : "") +
    // 标签/值可能是中文(确认门给商家看的就是中文)——印上画布前让模型翻译,数值单位不许动。
    // 不翻译=要求「全英文」的同一段简报里灌中文,把图推进乱码闸白烧两轮(对抗审查两路同报)。
    "Translate any non-English labels or words into natural English before printing; keep every number and unit exactly as given. " +
    "Fill a clean icon list of 6 to 8 specification rows in total — where rows are missing, add plausible ones " +
    "(material, weight, capacity, care, package contents) estimated from the reference image. " +
    // 大物件车③:大件的规格轴与小件不同(买家决策点是占地/承重/适龄/安装),条件判断交给模型
    "For a large floor-standing product, prefer rows like footprint size, load-bearing capacity, suitable age " +
    "range or user capacity, installation method and power rating, and add a top-view footprint callout with the floor area. " +
    dimText +
    "Add a capacity / usage reference visual (what fits inside or how it is used). " +
    "Across the bottom, a summary strip of 4 icon highlights repeating the most compelling specs. " +
    "Light background, thin rules, precise minimal typography, with one accent color family sampled from the product's own colorway. " +
    FAST_BRIEF_TAIL
  );
}

/**
 * 快出排槽:**5 张精品固定结构**(对齐竞品),零锁定零作业墙。
 * main/lifestyle 沿既有照片管线;feature/structure/detail 三槽携带完整设计简报(slots.brief)。
 * state/steps **永不排**(AI 编连拍必飘,Phase 2 再议);skipTypes 随漏斗运输供后续消费。
 * gate(planOnly)与 generation 必须共用本函数 ——「提示 N 张=生成 N 张=计费 N 张」。
 */
export function planAmazonSetFast(overrides?: Overrides): AmazonSetPlan {
  const ov = overrides ?? {};
  const confirmed = readConfirmedPrint(ov);
  const schema = getCategorySchema(confirmed?.category ?? (typeof ov.category === "string" ? ov.category : undefined));
  const bank = schema.sceneBank;
  const items: SetItem[] = [];

  items.push({ imageType: "main", label: "主图", asset: "main", slots: {} });
  // 场景优先级与九槽版同源:用户显式 > 品类场景库 > vision 推断 > 通用兜底
  items.push({
    imageType: "lifestyle",
    label: "场景图",
    asset: "scene",
    slots: { scene: str(ov.scene_a) ?? bank?.sceneA ?? readInferredScene(confirmed?.scene) ?? SCENE_A },
  });
  items.push({
    imageType: "feature",
    label: "卖点海报",
    asset: "scene",
    slots: { brief: buildFastBrief("poster", confirmed) },
  });
  items.push({
    imageType: "structure",
    label: "规格表",
    asset: "scene",
    slots: { brief: buildFastBrief("specsheet", confirmed) },
  });
  // ⚠️必须 hasOwnProperty:variantType 经客户端往返,是客户端可控字符串。裸下标会命中原型链——
  // "constructor"/"toString" 等键全 truthy,`??` 兜底永不触发,label 变 undefined、简报以
  // "undefined" 开头(对抗审查实测五个键全复现)。同仓定式见 service.ts 的 hasOwnProperty 用法。
  const variantKey = confirmed?.variantType ?? "";
  const resolvedKey = Object.prototype.hasOwnProperty.call(FAST_VARIANT_BRIEFS, variantKey)
    ? variantKey
    : "detail";
  const variant = FAST_VARIANT_BRIEFS[resolvedKey];
  items.push({
    imageType: "detail",
    label: variant.label,
    asset: "scene",
    // 照片收尾,不是设计收尾:变体槽是纯照片,排版护栏的文字类词会诱导模型加字
    // hands 标只落含人变体(resolvedKey 已过 hasOwnProperty 兜底,原型链键在此已坍缩成 "detail")
    slots: {
      brief: `${variant.body} ${FAST_PHOTO_TAIL}`,
      ...(HAND_VARIANTS.has(resolvedKey) ? { hands: "1" } : {}),
    },
  });

  return { items, locked: [], degraded: [], photoAllocation: byPosition(0) };
}

export function imageSet(skillId: string, overrides?: Overrides): SetItem[] {
  const kb = requireKb(skillId);
  const ov = overrides ?? {};

  if (skillId === "amazon-listing") {
    // 计费清单与规划共用同一条路:route 预扣按这里的 length,锁定槽由构造排除在外
    return planAmazonSet(ov).items;
  }
  if (skillId === "ugc-lifestyle") {
    const shots = Object.keys(kb.shots ?? {}); // 5 镜头(KB 顺序)
    return shots.map((shot, index) => ({
      imageType: shot,
      label: UGC_SHOT_LABELS[shot] ?? shot,
      asset: index === 0 ? "main" : "scene",
      slots: {},
    }));
  }
  if (skillId === "ai-stylist") {
    const personas = (kb.personas ?? []).slice(0, 5);
    return personas.map((persona, index) => ({
      imageType: "editorial_model",
      label: persona.nameCn,
      asset: index === 0 ? "main" : "scene",
      slots: { persona: persona.nameEn },
    }));
  }
  if (isApplianceSkill(skillId)) {
    // 电器六技能:每技能一图型,单张成套(六技能连出即一套详情页素材,单技能单图控成本)
    return [
      {
        imageType: kb.flagship,
        label: APPLIANCE_TYPE_LABELS[kb.flagship] ?? kb.flagship,
        asset: kb.flagship === "main" ? "main" : "scene",
        slots: {},
      },
    ];
  }
  throw new EcommerceSkillError(`未支持的电商 skill: ${skillId}`);
}

function appendUserText(prompt: string, userText?: string): string {
  const t = (userText ?? "").trim();
  if (t && t.length < 300) return prompt + `\nAdditional user request: ${t}`;
  return prompt;
}

function pickPersona(kb: EcommerceSkillKb, nameEn?: string): StylistPersona | null {
  if (!nameEn) return null;
  for (const persona of kb.personas ?? []) {
    if (persona.nameEn.toLowerCase() === String(nameEn).toLowerCase()) return persona;
  }
  return null;
}

export interface BuildPromptOptions {
  slots?: Record<string, string>;
  ctx?: BuildContext;
  overrides?: Overrides;
  userText?: string;
  /** 参考图主体品类(vision 判定)。服装向技能遇 product/appliance 自动切对应模板 */
  subjectKind?: SubjectKind;
  /** 仅 subjectKind=appliance 有意义:家用/商用场景库选择(vision 同次调用判定,缺省 household) */
  applianceContext?: ApplianceContext;
  /**
   * 品牌渲染提示(英文,已含"品牌色只作用于背景/道具,产品本体不变色"的优先级子句)。
   * 只作用于生成型图型;白底主图一律豁免,见 brandExemptImageType。
   */
  brandRenderHints?: string;
  /** 品牌禁用风格(英文 Avoid 行)。本链路的 negative 由 KB 固定,故禁用项走 prompt 内追加。 */
  brandAvoid?: string;
}

/**
 * 哪些图型**不能**带品牌色 / 画面风格。
 *
 * 白底合规主图是平台规则项:主体外一律纯白、不许有道具,系统还会跑白底占比质检。
 * 往这张图里灌配色或风格,轻则质检不过白烧一次钱,重则做出一张不能上架的主图——
 * 平台规则优先于风格表达,这条不作为可配置项。
 *
 * ⚠️「是不是白底合规主图」**不在这里判**,而是走 kb.isWhiteBgComplianceShot ——
 * 与 service.ts 那道白底质检门同一个判据。先前这里手写 `skillId === "amazon-listing"`,
 * 结果 `appliance-main`(同样纯白模板、同样跑质检)漏在名单外:风格真被注进去、
 * 质检报警,而质检失败只落 warning、钱照扣不退。手维护的名单一定会漏下一个。
 */
export function brandExemptImageType(skillId: string, imageType: string): boolean {
  if (isWhiteBgComplianceShot(skillId, imageType)) return true;
  // sizetruth 单列,别并进上面那条:它是**另一道**闸(只看白底、不看占比,阈值不同)。
  // 判据同样走 kb —— 这里先前手写 `imageType === "sizetruth"`,而 service.ts 的质检那份
  // 只写进了套图入口、漏了单张入口,两边就此漂移。
  return isSizeTruthWhiteBgShot(skillId, imageType);
}

/** buildBrandSetStep 的入参:只读 styleCtx 的风格面,结构化声明以免让 prompt.ts 反依赖 canvas-agent。 */
export interface BrandSetStyle {
  /** 空串 = 只有画面风格、没有品牌(look-only) */
  brandId?: string;
  name: string;
  renderHints?: string;
  avoidEn?: string;
}

/**
 * 技能卡套图的「风格已生效」留证行(SSE step)。返回 null = 本轮无可注入的风格,不发。
 *
 * ⚠️判据是 renderHints **或** avoidEn:禁用型品牌(只有 forbiddenStyles、没配色/关键词/字体)
 * renderHints 为空但 avoidEn 有值,而它的禁用清单确实进了每张非豁免图的 prompt
 * (见 buildPromptFor 唯一出口:avoid 独立于 hints)。此前只判 renderHints,于是这类品牌
 * "按它避开了禁用风格"这件事一个字都不报 —— 出了图却像没应用,与假完成声明同类。
 *
 * 措辞随成分变:有正向配色/风格 = 「按它出图」;只有禁用清单 = 「按它避开禁用风格」,
 * 别对禁用型品牌谎称做了正向造型。张数按 brandExemptImageType 扣豁免(与真实出图口径一致)。
 */
export function buildBrandSetStep(
  style: BrandSetStyle | null | undefined,
  skillId: string,
  imageTypes: string[]
): { step: string; detail: string } | null {
  if (!style || (!style.renderHints && !style.avoidEn)) return null;
  const total = imageTypes.length;
  const exempt = imageTypes.filter((t) => brandExemptImageType(skillId, t)).length;
  const applied = total - exempt;
  const label = style.brandId ? `品牌「${style.name}」` : `画面风格「${style.name}」`;
  const verb = style.renderHints ? "张按它出图" : "张按它避开禁用风格";
  const detail =
    `已应用${label}:${applied}/${total} ${verb}` +
    (exempt > 0 ? `,另 ${exempt} 张(白底主图/尺寸标注)按平台规则不上` : "");
  return { step: style.brandId ? "🎨 品牌套件" : "🎨 画面风格", detail };
}

/** 按具体图型拼装 prompt。ctx 携带 sellingPoints/specs(亚马逊信息图用)。 */
export function buildPromptFor(
  skillId: string,
  imageType: string,
  anchor: string,
  options?: BuildPromptOptions
): BuiltPrompt {
  const kb = requireKb(skillId);
  const ov = options?.overrides ?? {};
  const s = options?.slots ?? {};
  const c = options?.ctx ?? {};
  const defaults = kb.defaults;
  let [width, height] = kb.aspect;
  let negative = kb.negative;
  // 交付尺寸规格(2026-08-20 用户定稿):主图 2000×2000、其余四张 2048×2048。
  // 实测本网关 Gemini 通道无视 size/image_config/prompt 明示(恒 1K 档),且「恰好 2000²」
  // 没有任何模型档位能原生给 → 规格由 genOne 按 exactSize 终端重采样兑现;
  // 这里的 width/height 因此是「交付规格」。⚠️判据是 skillId+imageType:九槽遗留规划里的同名
  // 图型(main/lifestyle/…)同样会带上标志——但 amazon 生成入口已硬路由 planAmazonSetFast,
  // 九槽不可达,单张 flagship 入口带上则是有意的一致性。其它技能(键不同/技能不同)不带,行为不变。
  const FAST_EXACT_SIZE: Record<string, [number, number]> = {
    main: [2000, 2000],
    lifestyle: [2048, 2048],
    feature: [2048, 2048],
    structure: [2048, 2048],
    detail: [2048, 2048],
  };
  const amazonExact =
    skillId === "amazon-listing" && Object.prototype.hasOwnProperty.call(FAST_EXACT_SIZE, imageType);
  if (amazonExact) [width, height] = FAST_EXACT_SIZE[imageType];
  // UGC 生活化五镜头:交付规格 = kb.aspect(1024×1280 竖版 4:5)。实测网关 Gemini 通道无视尺寸参数,
  // 竖版请求恒出 928×1152(≈4:5 但差 0.7%,w*5≠h*4 → 诚实闸不敢说 4:5)。同亚马逊一样在 genOne
  // 终端重采样兑现——但照片必须 cover 裁切(裁 ~7px 肉眼无感),绝不能用亚马逊那套 contain 白底补边
  // (照片顶底会出现白边条)。width/height 已由 kb.aspect 给到 1024×1280,无需在此覆写。
  // ⚠️只咬 ugc-lifestyle:ai-stylist(3:4)/电器/亚马逊九槽遗留图型一律不设,别误伤它们的出图。
  const ugcExact = skillId === "ugc-lifestyle";
  const exactSize = amazonExact || ugcExact;
  const exactFit: "cover" | undefined = ugcExact ? "cover" : undefined;

  // 快出模式:简报槽直通 —— slots.brief 是完整英文「设计简报」(整张设计稿由模型一次画完,
  // 竞品同款做法),原样采用不走模板;锚点与品牌 hints/avoid 照拼(与生成型图型同规),负面词沿 KB。
  if (s.brief) {
    const parts = [s.brief];
    if (anchor) parts.push(`Product identity (must match exactly): ${anchor}`);
    // 与下方唯一出口**同一道豁免闸**:白底合规图型(主图/尺寸标注/构造图)不带品牌色与画面风格。
    // 此前这条直通路漏了闸 —— 快出构造图(specsheet 简报)成了整套里唯一被灌风格的白底图型,
    // 而界面与简报自身("one accent color family sampled from the product's own colorway")都承诺着不上。
    const briefExempt = brandExemptImageType(skillId, imageType);
    if (options?.brandRenderHints && !briefExempt) parts.push(options.brandRenderHints);
    if (options?.brandAvoid && !briefExempt) parts.push(options.brandAvoid);
    return { prompt: parts.join(" "), negative, width, height, ...(exactSize ? { exactSize } : {}), ...(exactFit ? { exactFit } : {}) };
  }

  let prompt: string;

  if (skillId === "amazon-listing") {
    const t = kb.templates!;
    const lang = defaults.lang ?? "English";
    if (imageType === "main") {
      prompt = fillTemplate(t.main, { anchor });
    } else if (imageType === "hero" || imageType === "handscale") {
      prompt = fillTemplate(t[imageType], { anchor });
    } else if (imageType === "sizetruth") {
      prompt = fillTemplate(t.sizetruth, { anchor });
    } else if (imageType === "feature") {
      // 与 infographic 同一条铁律:卖点文字绝不进出图 prompt,面板由服务端合成
      // {tone} 走 slots.theme;单张入口没有 planAmazonSet 灌值,overrides 直给也认
      prompt = fillTemplate(t.feature, {
        anchor,
        detail: s.detail || DETAIL_PT,
        tone: featureTone(s.theme ?? ov.feature_theme),
      });
    } else if (imageType === "state") {
      prompt = fillTemplate(t.state, { anchor, state: s.state || "shown in its typical in-use state" });
    } else if (imageType === "functions") {
      // 功能文字同样只进合成器;底图只负责把底部那条横带留干净
      prompt = fillTemplate(t.functions, { anchor });
    } else if (imageType === "steps") {
      // 正常路径这张底图会被 composeStepStrip 整张覆盖;它只是拼照片失败时的兜底
      prompt = fillTemplate(t.steps, { anchor, lang });
    } else if (imageType === "audience") {
      // 场合标签同样只进合成器;底图与功能图共用(底部一条净带)
      prompt = fillTemplate(t.audience, { anchor });
    } else if (imageType === "structure") {
      // 尺寸线与规格卡都由服务端合成叠上去;底图只负责让开右侧那条竖带
      prompt = fillTemplate(t.structure, { anchor });
    } else if (imageType === "icongrid") {
      // 参数文字同样只进合成器;底图沿用信息图那块(下三分之一负空间)
      prompt = fillTemplate(t.icongrid, { anchor, lang });
    } else if (imageType === "infographic") {
      // ⚠️刻意只填 {anchor}:模板已无 {sp1}-{sp4} 槽,卖点文字一律不进出图 prompt。
      // 这里原本会在推断为空时塞 SP_FILLERS("Great Value" 之类)——那是编造文案的现成弹药,
      // 一旦哪天模板又加回文字槽就会自动上膛,故连同填充逻辑一起删掉。
      prompt = fillTemplate(t.infographic, { anchor, lang });
    } else if (imageType === "specs") {
      // 同上:参数一律不进出图 prompt,SPEC_FILLERS("Premium material" 之类)已不再注入
      prompt = fillTemplate(t.specs, { anchor, lang });
    } else if (imageType === "multiangle") {
      prompt = fillTemplate(t.multiangle, { anchor, lang });
    } else if (imageType === "lifestyle") {
      let scene = s.scene || SCENE_A;
      // 品类自适应:电器参考图把通用居家场景(木桌/书桌旁)换成电器场景库(家用厨房/商超便利店);
      // 用户 overrides 自带的场景不动
      if (options?.subjectKind === "appliance") {
        const bank = APPLIANCE_VENUES[options?.applianceContext ?? "household"];
        if (scene === SCENE_A) scene = bank.sceneA;
        else if (scene === SCENE_B) scene = bank.sceneB;
      }
      // 大物件车②:比例锚拼在填模板之后(scene 槽保持纯场景描述,见常量处注释)
      prompt = fillTemplate(t.lifestyle, { anchor, scene }) + LIFESTYLE_SCALE_ANCHOR;
    } else if (imageType === "detail") {
      let detail = s.detail || DETAIL_PT;
      // 电器自适应的判据是「这个焦点是不是我们自己的兜底」,不是「等不等于某一个常量」。
      // v2 给套图里的细节图换了默认焦点(DETAIL_SHOT_PT),原来那条 `=== DETAIL_PT` 就永不成立:
      // 界面已经喊过「已切电器模板」,细节图却仍按箱包/服装词汇出图——宣称了却没做。
      if (options?.subjectKind === "appliance" && isDefaultDetailFocus(detail)) detail = APPLIANCE_DETAIL_PT;
      // 要叠实拍插图才留位:没有插图的微距图铺满画面才好看,凭空留白反而是退步
      prompt = fillTemplate(t.detail, { anchor, detail, inset_space: s.inset_refs ? DETAIL_INSET_SPACE : "" });
    } else {
      throw new EcommerceSkillError(`未知亚马逊图型: ${imageType}`);
    }
  } else if (skillId === "ugc-lifestyle") {
    const modelDesc = str(ov.model_desc) ?? defaults.model_desc;
    const bottoms = str(ov.bottoms) ?? defaults.bottoms;
    // 品类自适应:非服装参考图切产品/电器使用场景模板(镜头键与服装版一一对应,电器缺项回落产品版再回落服装版)
    const mode =
      options?.subjectKind === "appliance"
        ? { ...kb.productMode, ...kb.applianceMode }
        : options?.subjectKind === "product"
          ? kb.productMode
          : undefined;
    const base = mode?.base ?? kb.base!;
    const closing = mode?.closing ?? kb.closing!;
    const shotBook = mode?.shots ?? kb.shots;
    // 服装模式专属反手持 negative:产品/电器模式手持才是对的,绝不共用(2026-08-20 上身强制)。
    // 判据锚在「实际选中的 base」而非 mode 真值:万一 KB 残缺让非服装态回落到服装 base,
    // negative 必须跟着 base 走,不许出现「服装措辞正文 + 无反手持 negative」的错配(对抗审查 B7)。
    if (base === kb.base) negative += UGC_GARMENT_NEGATIVE_EXTRA;
    // 未知镜头落 flagship(对齐生产);连 flagship 都缺说明 KB 残缺,抛错而不是拼出没有场景段的残缺 prompt
    let shot = shotBook?.[imageType] ?? shotBook?.[kb.flagship];
    if (!shot) throw new EcommerceSkillError(`未知 UGC 镜头: ${imageType}`);
    // 电器镜头带 {venue} 槽:按家用/商用场景库填(服装/产品镜头无槽,不动)
    if (options?.subjectKind === "appliance") {
      const bank = APPLIANCE_VENUES[options?.applianceContext ?? "household"];
      shot = fillTemplate(shot, { venue: str(ov.venue) ?? bank.ugc });
    }
    prompt =
      fillTemplate(base, { model_desc: modelDesc, anchor, bottoms }) + "\n" + shot + "\n" + closing;
    prompt = appendUserText(prompt, options?.userText);
  } else if (skillId === "ai-stylist") {
    const persona = pickPersona(kb, s.persona || str(ov.persona));
    let modelDesc = str(ov.model_desc) ?? defaults.model_desc;
    if (persona && !str(ov.model_desc)) {
      modelDesc = `${modelDesc}, ${persona.modelHint}`;
    }
    const styling = str(ov.styling) ?? defaults.styling;
    const setting = str(ov.setting) ?? (persona ?? kb.personas![0]).setting;
    const pose = str(ov.pose) ?? kb.poses![0];
    const accessory = str(ov.accessory);
    const accessoryLine = accessory ? `EMPHASIZED ACCESSORY: ${accessory}, prominently visible\n` : "";
    // 品类自适应:非服装参考图改用"模特手持产品/随柜展示电器"模板(均无 styling 槽);电器缺项回落产品版
    const nonGarment = options?.subjectKind === "product" || options?.subjectKind === "appliance";
    const template =
      (options?.subjectKind === "appliance" && kb.applianceMode?.template) ||
      (nonGarment && kb.productMode?.template) ||
      kb.template!;
    prompt = fillTemplate(template, {
      model_desc: modelDesc,
      anchor,
      styling,
      accessory_line: accessoryLine,
      setting,
      pose,
    });
    prompt = appendUserText(prompt, options?.userText);
  } else if (isApplianceSkill(skillId)) {
    // 电器六技能:模板即该技能唯一图型(传错图型也按旗舰拼,技能本身定义了拍法)
    const template = kb.template!;
    const bank = APPLIANCE_VENUES[options?.applianceContext ?? "household"];
    const type = kb.flagship;
    if (type === "main") {
      prompt = fillTemplate(template, { anchor });
    } else if (type === "model" || type === "scene") {
      prompt = fillTemplate(template, { anchor, venue: str(ov.venue) ?? bank.stage });
    } else if (type === "detail") {
      prompt = fillTemplate(template, { anchor, detail: str(ov.detail) ?? s.detail ?? APPLIANCE_DETAIL_PT });
    } else if (type === "feature") {
      prompt = fillTemplate(template, { anchor, feature: str(ov.feature) ?? APPLIANCE_FEATURE_PT });
    } else if (type === "benefit") {
      const benefit =
        str(ov.benefit) ??
        (c.sellingPoints?.length ? String(c.sellingPoints[0]) : undefined) ??
        APPLIANCE_SP_FILLERS[0];
      prompt = fillTemplate(template, { anchor, benefit });
    } else {
      throw new EcommerceSkillError(`未知电器图型: ${type}`);
    }
    prompt = appendUserText(prompt, options?.userText);
  } else {
    throw new EcommerceSkillError(`未支持的电商 skill: ${skillId}`);
  }

  // 品牌提示统一在唯一出口追加:上面每个分支都自己拼 prompt,逐个改会漏,而漏掉的那张
  // 恰恰会变成"整套里就它不像本品牌"。白底主图在此豁免(平台合规 > 品牌表达)。
  // ⚠️avoid(禁用清单)独立于 hints:禁用型品牌(只填了 forbiddenStyles、没配色/关键词/字体)
  // 的 brandRenderHints 为空,但它的「从不用荧光色」是硬约束,必须照样进 prompt —— 与上方 brief
  // 直通路、封面/Logo 导演路(run-turn F13「品牌禁用风格这道硬约束保留」)同一口径。此前把 avoid
  // 嵌在 hints 门内,这类品牌的照片图(走这条唯一出口)与乱码回落图(去 brief 后也走这里)会静默丢禁用行。
  if (!brandExemptImageType(skillId, imageType)) {
    const brandSuffix = [options?.brandRenderHints, options?.brandAvoid].filter(Boolean).join(" ");
    if (brandSuffix) prompt = `${prompt}\n\n${brandSuffix}`;
  }

  return { prompt, negative, width, height, ...(exactSize ? { exactSize } : {}), ...(exactFit ? { exactFit } : {}) };
}

/** flagship 便捷入口(单张,agent 工具用)。 */
export function buildFlagshipPrompt(
  skillId: string,
  anchor: string,
  options?: Pick<BuildPromptOptions, "overrides" | "userText" | "subjectKind">
): BuiltPrompt {
  const kb = requireKb(skillId);
  return buildPromptFor(skillId, kb.flagship, anchor, options);
}

/** 无产品图/锚点失败时的通用锚点。 */
export function fallbackAnchor(kb: EcommerceSkillKb): string {
  const noun = kb.kind === "appliance" ? "appliance" : kb.kind === "product" ? "product" : "garment";
  return `the exact ${noun} shown in the reference image`;
}

const TEXT_ONLY_REFERENCE_ANCHOR_RE =
  /\bthe exact (?:product|appliance|garment|hero product|hero appliance) shown in the reference image\b/gi;
const TEXT_ONLY_REFERENCE_LINE_RE = /reference image/i;

/** 纯文字、没有参考图时，把模板里的 “reference image” 锚定改写为用户 brief。
 * 否则图片模型会照着 “EXACTLY as shown in the reference image” 画一个没有来源的黑盒。 */
export function textOnlyPrompt(prompt: string, userText: string): string {
  const brief = userText.replace(/\s+/g, " ").trim().slice(0, 280);
  const replaced = prompt.replace(TEXT_ONLY_REFERENCE_ANCHOR_RE, brief);
  const cleaned = replaced
    .split("\n")
    .filter(
      (line) =>
        !TEXT_ONLY_REFERENCE_LINE_RE.test(line) &&
        !line.includes(`Additional user request: ${brief}`)
    )
    .join("\n");
  return cleaned.replace(/\n{3,}/g, "\n\n").trim();
}

/**
 * 亚马逊图型 → 中文标签。**这是图型清单的唯一权威表。**
 *
 * ⭐⭐⭐ 导出它是因为它出过事:画布 agent 的 `generate_ecommerce_shot` 工具在
 * `canvas-agent/tools.ts` 里**手抄了一份**能选的图型(只有 6 个),v2 新增
 * functions/structure/steps/audience 时那份一个都没跟着改。后果不是报错 ——
 * agent 在文字方案里照样承诺「适用场景条」,真调工具时从它认识的那 6 个里挑一个顶上,
 * 用户拿到的一套里出现**两张一模一样的卖点图**,而全链路没有任何东西报警(真机实测)。
 * 现在那份描述从这张表派生,加图型只改这里一处。
 */
export const AMAZON_TYPE_LABELS: Record<string, string> = {
  main: "主图",
  hero: "主体展示",
  feature: "卖点图",
  state: "功能状态",
  functions: "功能图",
  structure: "构造图",
  audience: "适用场景",
  steps: "使用步骤",
  icongrid: "量化参数栏",
  sizetruth: "尺寸标注",
  handscale: "手持比例",
  infographic: "卖点信息图",
  specs: "参数信息图",
  multiangle: "多角度展示",
  lifestyle: "场景图",
  detail: "细节特写",
};

/** 单张出图时该图型的中文标签(节点名/思考链用)。 */
export function imageTypeLabel(skillId: string, imageType: string): string {
  if (skillId === "amazon-listing") return AMAZON_TYPE_LABELS[imageType] ?? imageType;
  if (skillId === "ugc-lifestyle") return UGC_SHOT_LABELS[imageType] ?? imageType;
  if (skillId === "ai-stylist") return "模特图";
  if (isApplianceSkill(skillId)) return APPLIANCE_TYPE_LABELS[imageType] ?? imageType;
  return imageType;
}

/** ai-stylist 的中文讲解(对齐生产 _narration,主图节点携带)。 */
export function stylistNarration(kb: EcommerceSkillKb, overrides?: Overrides): Record<string, string> {
  const persona = pickPersona(kb, str((overrides ?? {}).persona)) ?? kb.personas![0];
  return {
    造型亮点: `人设「${persona.nameCn} ${persona.nameEn}」（${persona.style}）；服装为绝对主角，配饰退居其次。`,
    转化优势: `主打「${persona.fit}」，面向对应细分人群，突出商品在该生活方式语境下的向往感。`,
  };
}
