/**
 * 套图确认门的方案文案 — 纯函数,便于单测锁口径。
 *
 * 这段文字是"不编造规格"承诺对用户可见的那一半:印什么、缺什么、缺的怎么办,
 * 都必须在用户点确认之前写清楚。九图改造后再加两件:锁定槽(缺输入不生成、不扣费、
 * 补了解锁)与品类卖点候选(引导用户给出带数值的卖点)。措辞改动请连同测试一起改。
 *
 * 排版走气泡自带的 mini-markdown(见 message-markdown.ts / MessageRenderer.tsx):
 * 分节用 heading、清单用项目符号(长行才有悬挂缩进,否则折行后看不出条目边界)。
 * 加粗是气泡里唯一的强调档(正文 muted、加粗提亮到 foreground),因此**按预算发放**:
 * 只给"会改变用户此刻决定"的地方——确认要花钱、我们不代填、以及两条补料通道。
 * 加粗一多就等于没加粗;加第六处之前,先去改单测里那条预算断言。
 */
export interface EcommercePlanData {
  skillTitle: string;
  total: number;
  labels: string[];
  hasReference: boolean;
  userText?: string;
  aiPoints?: string[];
  /** 每条卖点的说明(Task B,两级);按 index 与 aiPoints 对齐,回显供商家核对 */
  pointDetails?: string[];
  specTable?: { label: string; value: string }[];
  missingSpecs?: string[];
  /** 被物理自洽检查剔除的参数(要向用户交代理由,不能悄悄消失) */
  rejectedSpecs?: { label: string; value: string; reason: string }[];
  /** 缺输入未解锁的槽位 */
  lockedSlots?: { label: string; ask: string }[];
  /**
   * 缺输入被降级的槽位(照生成照收费,但不是本来那张)。
   * 必须在**确认之前**说 —— 出图之后再说,钱已经花了,「补两个数能换回来」就成了马后炮。
   */
  degradedSlots?: { from: string; to: string; ask: string }[];
  /**
   * 补位槽:高价值槽缺料锁定后,拿通用展示图兜到最低张数(照生成照收费)。
   * 与降级槽同理由必须在**确认之前**说 —— 让用户在花钱前就知道
   * 「这几张是凑数的、补了料就换成真内容」,而不是拿到图之后才发现。
   */
  fillerSlots?: { label: string }[];
  /** 品类卖点候选(带 __ 数值空) */
  pointCandidates?: string[];
  /** 已从商家原文里认出的功能(功能图会印这几条) */
  functions?: string[];
  /** 还没认到的功能候选,只作引导:提到哪几条就印哪几条 */
  functionCandidates?: string[];
  /** AI 建议的适用场合标签(会印在图上,须商家过目) */
  audience?: string[];
  /** P2 已收到的补充照片张数(在途门里再发的照片) */
  detailCount?: number;
  /** 真实的照片分配(由 planAmazonSet 侧算出并回传);缺省时文案退回"按上传顺序" */
  photoAllocation?: PhotoAllocation;
}

/**
 * 照片分配回显。**必须印真实分配,不能印规则** —— 分配现在由 `assignPhotoRoles` 算
 * (先按 vision 判出的内容分,拿不到分类才落位置),印一句写死的"第1张→功能状态"
 * 在分类生效时就是**假话**,而商家正是照着这句话去调整照片顺序的。
 *
 * 没分类出来时如实说"按上传顺序分的" —— 判断可以失败,但不能假装成功。
 */
function photoAllocationLine(n: number, a?: PhotoAllocation): string {
  if (n <= 0) return "";
  const nth = (i: number) => `第${i + 1}张`;
  const parts: string[] = [];
  if (a?.state !== undefined) parts.push(`${nth(a.state)}→功能状态参考`);
  if (a?.insets?.length) parts.push(`${a.insets.map(nth).join("、")}→细节图插图`);
  if (a?.steps?.length) parts.push(`${a.steps.map(nth).join(" → ")}→使用步骤 1/2/3`);
  else parts.push(`使用步骤还差 ${Math.max(0, 3 - (a?.steps?.length ?? 0))} 张(要 3 张按顺序的使用照)`);
  const how = a?.classified ? "按内容自动归类" : "按上传顺序分配";
  return `📷 **已收到 ${n} 张补充照片**（${how}）：${parts.join("，")} —— 分错了直接说一声`;
}

/** 分配结果(与 prompt.ts 的 PhotoAssignment 同形;此处只读不算,不引 lib 免得把整包拖进前端) */
export interface PhotoAllocation {
  state?: number;
  insets?: number[];
  steps?: number[];
  classified?: boolean;
}

/**
 * 确认门回显过、确认时必须原样回传的那一份。**服务端只印这一份。**
 *
 * ⭐⭐⭐ 这里存在的唯一理由是它出过事:两处调用点(设门确认 / 免门直出)各手写一个
 * `{ specTable, aiPoints, category }` 字面量。新增 `functions` 与 `scene` 时,类型、state、
 * overrides 组装全接好了,**唯独这两个字面量没跟着加** —— 于是门里排 8 张含「功能图」、
 * 确认后变 7 张功能图凭空消失;门里场景是「公园小径的婴儿车」、出图变回「客厅木桌」。
 * 整整两个档位的功能在真实前端路径上**一张都没出过**,而 route 那一跳有测试、
 * compose 那一跳全是手搓 confirmed_print,**前端回传这一跳全仓无人站岗**。
 */
export interface ConfirmedGateData {
  aiPoints?: string[];
  /** 每条卖点的说明(Task B,两级卖点图);按 index 与 aiPoints 对齐,随 confirmed_print 往返 */
  pointDetails?: string[];
  specTable?: { label: string; value: string }[];
  category?: string;
  functions?: string[];
  scene?: string;
  audience?: string[];
  photoRoles?: string[];
  /** 快出:vision 判「对这件产品不合理」的图型(如项链的 state);排槽侧跳过 */
  skipTypes?: string[];
  /** 快出:第 5 张变体选型(白名单收口在抽取层) */
  variantType?: string;
  /** 交付命名用中文品名(vision 看图给);fastDisplayName 消费 */
  productNoun?: string;
}

export const CONFIRMED_KEYS = [
  "aiPoints", "pointDetails", "specTable", "category", "functions", "scene", "audience", "photoRoles",
  "skipTypes", "variantType", "productNoun",
] as const;

/**
 * 键表漏了字段 ⇒ **tsc 当场报错**,不是靠下一个人记得改两处。
 *
 * ⚠️初版写成 `const c: Record<keyof T, true> = Object.fromEntries(...) as Record<keyof T, true>`
 * —— 那个 `as` 把检查整个绕过去了,变异实测 tsc **一条都没报**:一个宣称是编译期闸、
 * 实际什么都不做的假闸,比没有闸更坏。这里用条件类型,漏键时 `_cover` 的类型不再是
 * `true` 而是一个带缺键名的元组,赋值当场失败。
 */
type MissingConfirmedKey = Exclude<keyof ConfirmedGateData, (typeof CONFIRMED_KEYS)[number]>;
const _cover: [MissingConfirmedKey] extends [never] ? true : ["CONFIRMED_KEYS 少了", MissingConfirmedKey] = true;
void _cover;

/** 从门里存的那份挑出要回传的字段。两处调用点共用,绝不再各写一个字面量。 */
export function pickConfirmed(src: ConfirmedGateData): ConfirmedGateData {
  const out: ConfirmedGateData = {};
  for (const key of CONFIRMED_KEYS) {
    if (src[key] !== undefined) (out as Record<string, unknown>)[key] = src[key];
  }
  return out;
}

/**
 * 服务端认的 confirmed_print 载荷形状(键名与 compose-data 的 ConfirmedPrintData / readConfirmedPrint 一致)。
 * 五个数组键必出(空数组=门里没回显这类字);scene/category 没值就不塞(JSON 也会丢 undefined)。
 */
export interface ConfirmedPrintPayload {
  points: string[];
  pointDetails: string[];
  specs: { label: string; value: string }[];
  functions: string[];
  audience: string[];
  photoRoles: string[];
  skipTypes: string[];
  scene?: string;
  category?: string;
  variantType?: string;
  productNoun?: string;
}

/**
 * 门里**每个**确认键都必须在载荷里有落点 —— 与 _cover 同源的第二道编译期断言。
 * _cover 逼「门里新增键 → 必进 CONFIRMED_KEYS」,这张表再逼「→ 必映射到某个载荷键」:
 * 于是「新增确认字段却在某一跳漏接」(functions/scene/audience 三次、photoRoles 第四次复发的**真实**方向)
 * 在编译期就卡住,而不只是挡「删字段」那个从没发生过的方向。新增门键时,这里逼你顺手在
 * ConfirmedPrintPayload 与 toConfirmedPrint 的 return 里各接一处。
 */
const _gateReachesPayload: Record<keyof ConfirmedGateData, keyof ConfirmedPrintPayload> = {
  aiPoints: "points",
  pointDetails: "pointDetails",
  specTable: "specs",
  functions: "functions",
  audience: "audience",
  photoRoles: "photoRoles",
  skipTypes: "skipTypes",
  scene: "scene",
  category: "category",
  variantType: "variantType",
  productNoun: "productNoun",
};
void _gateReachesPayload;

/**
 * 门里 ConfirmedGateData → 服务端认的 confirmed_print 载荷,**全仓唯一一处映射**。
 * CanvasChatPanel(确认后真出图)与 generate route(方案预览算张数)共用同一处,
 * 结构性保证「确认的方案 = 生成并计费的方案」—— 两处各写一份才会漂移成「确认 8 张、出图 6 张」。
 *
 * 键名要换:门里 aiPoints/specTable → 载荷 points/specs;其余同名。分层设防,不靠下一个人记性:
 *   ① 载荷五个数组键必填 ⇒ 谁把 audience/photoRoles 从下面 return 删掉,tsc 当场报「缺 xxx」(挡「删已有必填键」);
 *   ② `_gateReachesPayload` 逼门里新增键必须**指名**一个载荷落点(挡「加了键连名都没提」);
 *      ⚠️ 但它只查「指了名」、查不到「真写进 return」—— 指向一个已有键、return 里不写,类型层照样过
 *      (对抗审查实测两种变异均 tsc 绿)。所以「新增键真到载荷」这层由 ③a 兜,不靠类型。
 *   ③ 测试(ecommerce-plan-text.test.ts):a) 逐 CONFIRMED_KEY 塞哨兵值,断言每个值都现身在载荷里
 *      (这才真挡「加了键、return 漏写」——三/四次复发的真实方向);b) readConfirmedPrint(toConfirmedPrint(满门))
 *      + assignPhotoRoles 断言 photoRoles 真活到后端且**可消费**(挡跨边界丢字/域不匹配被降级)。
 * ⚠️ 仍非万无一失:上游 plan→pendingEc 那几跳(见 CanvasChatPanel 的 setPendingEcommerce)现已把 photoRoles
 *    一并接上,但目标类型仍全 optional,再新增字段仍要在那里手接 —— 那条链的结构性收口是另一件事。
 */
export function toConfirmedPrint(gate: ConfirmedGateData): ConfirmedPrintPayload {
  return {
    points: gate.aiPoints ?? [],
    pointDetails: gate.pointDetails ?? [],
    specs: gate.specTable ?? [],
    functions: gate.functions ?? [],
    audience: gate.audience ?? [],
    photoRoles: gate.photoRoles ?? [],
    skipTypes: gate.skipTypes ?? [],
    // scene/category/variantType 没值就不出现(JSON 序列化本也会丢 undefined);后端按 confirmed_print
    // 这个外层键在不在判门跑没跑过,内层可选键缺席与空值同义。
    ...(gate.scene !== undefined ? { scene: gate.scene } : {}),
    ...(gate.category !== undefined ? { category: gate.category } : {}),
    ...(gate.variantType !== undefined ? { variantType: gate.variantType } : {}),
    ...(gate.productNoun !== undefined ? { productNoun: gate.productNoun } : {}),
  };
}

/**
 * UGC 上身图逐场景一句话价值点(交付清单用,2026-08-20 对标 Lovart)。
 * 键=服务端交付名(=prompt.ts 的 UGC_SHOT_LABELS 值,service 对 UGC 用 item.label 原样交付,
 * 测试有映射钉死断言,改标签必须两处同步);服装模式与产品模式各一份——产品模式的图是
 * 「真实使用/手持场景」,套穿搭话术就是撒谎。电器/未知模式不配价值点句(电器镜头是
 * 使用场景库,这两份话术都会自相矛盾,宁缺毋滥)。名字对不上只丢价值点句、不丢条目。
 */
export const UGC_SCENE_NOTES_GARMENT: Record<string, string> = {
  镜子自拍: "卧室穿衣镜 OOTD，自然窗光的日常居家真实感",
  咖啡厅坐姿: "都市咖啡馆氛围，生活方式种草感",
  "0.5x 广角街拍": "街头动态抓拍，Gen-Z 年轻化视角",
  户外全身: "自然光下的完整全身穿搭展示",
  室内俯拍: "居家慵懒视角，亲近氛围与上身细节",
};

export const UGC_SCENE_NOTES_PRODUCT: Record<string, string> = {
  镜子自拍: "居家随手拍，产品上手真实感",
  咖啡厅坐姿: "咖啡馆桌面场景，日常氛围",
  "0.5x 广角街拍": "街头广角抓拍，出街携带场景",
  户外全身: "户外自然光，真实生活瞬间",
  室内俯拍: "居家俯拍视角，突出产品细节",
};

/**
 * UGC 交付分支(对标 Lovart 的结构化交付,2026-08-20):场景清单逐条「名字—价值点+实测尺寸」,
 * 创作要点段,收尾给真实存在的调整路径。**每句都由真实交付推导**,这是与竞品文案的根本差别:
 * - 场景只列成功张,数量用 delivered 实数;
 * - 「4:5」只有实测尺寸全部对得上才说(全竖版降级说竖版构图,否则整行不出现;0 尺寸不算数);
 * - 「参考图+锚点双重锁定」要真挂了参考图**且**锚点没降级才说(锚点失败有 ⚠️ 警告,
 *   同一条消息里一半承认失败一半吹双重锁定=自打耳光,对抗审查三人齐中);
 * - mode 由服务端 vision 判定回传:garment 说上身,product 说使用场景,appliance/未知不配
 *   场景话术(名字+尺寸照列);
 * - 模特非同一人是管线事实(五张独立 i2i),写成多样性卖点而不是留给买家自己发现;
 * - 收尾只指真实存在的路径:单张调整=图卡「修改」;整套重来=重新点技能卡(发消息不会
 *   重出套图——发送即清空技能选择,走对话;先前那句「再发消息会重新扣费」是编造,已杀)。
 */
function formatUgcSetFinalText(input: {
  succeeded: number;
  total: number;
  delivered: { name: string; width: number; height: number }[];
  mode?: string;
  hasReference?: boolean;
  warnings: string[];
  warnText: string;
}): string {
  const garmentMode = input.mode === undefined || input.mode === "garment";
  const productMode = input.mode === "product";
  const applianceMode = input.mode === "appliance";
  const notes = garmentMode ? UGC_SCENE_NOTES_GARMENT : productMode ? UGC_SCENE_NOTES_PRODUCT : {};
  // 服装名带前导空格:「张 UGC …」中英夹排要空格,纯中文名不要;未知 mode 用最少承诺的「场景图」
  const noun = garmentMode ? " UGC 生活化上身图" : productMode || applianceMode ? "真实使用场景图" : "场景图";
  const head =
    input.succeeded === input.total
      ? `📸 已生成 ${input.total} 张${noun}：`
      : `📸 已生成 ${input.succeeded}/${input.total} 张${noun}：`;
  const list = input.delivered
    .map((d, i) => {
      const note = (notes as Record<string, string | undefined>)[d.name];
      // 序号放进加粗内:气泡 mini-markdown 会把行首「数字.」剥成项目符号,序号全灭(对抗审查 C5)
      const nameLine = note ? `**${i + 1}. ${d.name}** — ${note}` : `**${i + 1}. ${d.name}**`;
      return `${nameLine}\n\n尺寸：${d.width}×${d.height}`;
    })
    .join("\n");
  const highlights: string[] = ["🎯 这套图的创作要点："];
  const anchorDegraded = input.warnings.some((w) => w.includes("锚点"));
  if (input.hasReference && !anchorDegraded) {
    highlights.push(
      garmentMode
        ? "- 产品还原：参考图 + 文字锚点双重锁定颜色/版型/细节"
        : "- 产品还原：参考图 + 文字锚点双重锁定颜色与细节"
    );
  }
  highlights.push(
    garmentMode
      ? "- 真实 UGC 质感：手机随手拍、自然光、素人真实感，非棚拍"
      : "- 真实 UGC 质感：手机随手拍、自然光、生活化场景，非棚拍"
  );
  if (input.delivered.length >= 2) {
    highlights.push(
      garmentMode
        ? `- ${input.delivered.length} 种差异化场景（各张独立生成，模特非同一人），发帖不重复`
        : `- ${input.delivered.length} 种差异化生活场景，发帖不重复`
    );
  }
  const sized = input.delivered.every((d) => d.width > 0 && d.height > 0);
  const all45 = sized && input.delivered.every((d) => d.width * 5 === d.height * 4);
  const allPortrait = sized && input.delivered.every((d) => d.height > d.width);
  if (all45) {
    highlights.push("- 竖版 4:5，适配 Instagram / 小红书信息流");
  } else if (allPortrait) {
    highlights.push("- 竖版构图，适配社交信息流");
  }
  const tail = "要调整某一张：点画布上该图卡片的「修改」。想再来一套：重新点一次技能卡（会再次扣积分）。";
  return `${head}\n${list}\n\n${highlights.join("\n")}\n\n${tail}${input.warnText}`;
}

/**
 * 完成消息=统一交付清单(2026-08-20 用户定稿):原图千奇百怪,交付口径必须整齐。
 * 逐张「亚马逊{图型}-{内容}」+「尺寸:宽×高」(全角冒号;条目内空一行,与用户举例逐行一致)。
 * delivered 缺席(老响应/全败)回落旧句——绝不渲染空清单。抽成纯函数进本文件是终审 F1 的收口:
 * 上一版把格式写在面板里,批量替换静默没命中、54 条测试全在服务端,最后一跳漏接零告警。
 * ugc-lifestyle 走结构化交付分支(同日用户指示对标 Lovart),亚马逊定稿格式不动。
 */
export function formatEcommerceSetFinalText(input: {
  skillId: string;
  skillTitle: string;
  succeeded: number;
  total: number;
  delivered: { name: string; width: number; height: number }[];
  warnings: string[];
  /** 服务端 vision 品类判定(garment/product/appliance);缺席=老服务端,按 garment 文案走 */
  mode?: string;
  /** 本次真挂了参考图才许说「参考图双重锁定」 */
  hasReference?: boolean;
}): string {
  const warnText = input.warnings.length ? `\n\n⚠️ ${input.warnings.join("\n⚠️ ")}` : "";
  if (!input.delivered.length) {
    return `✅ 电商套图完成：成功 ${input.succeeded}/${input.total} 张，已放入画布。${warnText}`;
  }
  if (input.skillId === "ugc-lifestyle") {
    return formatUgcSetFinalText({
      succeeded: input.succeeded,
      total: input.total,
      delivered: input.delivered,
      mode: input.mode,
      hasReference: input.hasReference,
      warnings: input.warnings,
      warnText,
    });
  }
  // 亚马逊分支保持「张亚马逊套图：」为**连续字面量**(不经插值拼)——发车产物判据靠 grep 字面量,
  // 插值会把它劈成碎片(deliverfmt 首轮步10 实测 FATAL);同理别把这段重构成 `张${name}：`。
  const head =
    input.skillId === "amazon-listing"
      ? input.succeeded === input.total
        ? `✅ 已生成 ${input.total} 张亚马逊套图：`
        : `✅ 已生成 ${input.succeeded}/${input.total} 张亚马逊套图：`
      : input.succeeded === input.total
        ? `✅ 已生成 ${input.total} 张「${input.skillTitle}」：`
        : `✅ 已生成 ${input.succeeded}/${input.total} 张「${input.skillTitle}」：`;
  const list = input.delivered.map((d) => `${d.name}\n\n尺寸：${d.width}×${d.height}`).join("\n");
  return `${head}\n${list}${warnText}`;
}

/**
 * 门里累计补充文本的合并 + 封顶。**新打的那句必须完整活下来。**
 *
 * 后端 `userText` 超 300 字会整段静默丢弃,故前端先封顶留余量。先前写成
 * `[旧, 新].join("；").slice(0, 280)` —— **保前缀丢后缀**,而用户刚打的字永远在尾部:
 * 首轮已经写满描述的商家,第二轮照着确认门的话术补「防漏，保温12小时」,
 * 那句会被整段切掉,他照做了却什么都没解锁(对抗审查实测)。
 *
 * 正解是反过来:新的一句优先占额度,剩余额度留给旧文本的**尾部**(离当下最近的上下文)。
 *
 * ⚠️⚠️ 但旧文本**只能按小句边界截**,绝不能从字符中间切。终审实测:
 * 「本款不防漏」+ 276 字,用户再打一个「好」→ 裸 `slice(-room)` 把开头切成「防漏很好用…」,
 * `matchFunctions` 当场认出「防漏密封」并印上图 —— **把商家亲口否认的功能印了出去**。
 * 否定判定是按小句做的,从半句话中间下刀会把否定词切掉、只留肯定的半截,
 * 等于从上游把 fail-closed 喂坏。所以切不出边界就整段丢掉。
 */
const CLAUSE_MARK = /[，,。.；;、！!？?\n\r]/;

export function mergeGateText(prev: string | undefined, next: string | undefined, budget = 280): string | undefined {
  const fresh = (next ?? "").trim().slice(0, budget);
  const old = (prev ?? "").trim();
  const keepTail = (text: string, room: number): string => {
    if (room <= 0 || !text) return "";
    if (text.length <= room) return text;
    const cut = text.slice(text.length - room);
    const at = cut.search(CLAUSE_MARK); // 从第一个小句边界之后重新起头
    return at < 0 ? "" : cut.slice(at + 1).trim();
  };
  if (!fresh) return keepTail(old, budget) || undefined;
  const kept = keepTail(old, budget - fresh.length - 1);
  return kept ? `${kept}；${fresh}` : fresh;
}

/**
 * 用户补充里的空白一律折平成单个空格 —— 同 canvas-agent/copy.ts 的 line()。
 * 这条消息带 markdown 结构,用户的话若含换行,下一行开头的 "#"/"-" 会被解析成
 * 我们自己的标题/条目:等于让用户在助手气泡里伪造系统在说话。
 */
const flatten = (text: string): string => text.replace(/\s+/g, " ").trim();

export function renderEcommercePlanText(data: EcommercePlanData): string {
  const lines = [`## 🛍️ 「${data.skillTitle}」出图方案`, `- 共 ${data.total} 张:${data.labels.join("、")}`];

  const points = data.aiPoints ?? [];
  const specs = data.specTable ?? [];
  const missing = data.missingSpecs ?? [];
  const rejected = data.rejectedSpecs ?? [];
  const candidates = data.pointCandidates ?? [];
  // 只有拿到了印字预览(亚马逊套图)才出这一段;别的技能不印字,凭空承诺反而是误导
  const hasPreview = Boolean(data.aiPoints || data.specTable || data.missingSpecs);

  if (hasPreview) {
    lines.push("", "## ✍️ 将印上图的文字(确认后才会印,请先核对)");
    if (points.length) {
      const details = data.pointDetails ?? [];
      // 两级卖点图:每条卖点**单独一行**回显给商家核对(确认后才印)。**正文与说明都压平**——
      // 它们是 AI 产的文本(产品图是用户可控输入),带换行 + 下一行的 `#`/`-` 会在助手气泡里
      // 伪造出我们的标题/条目;而一行一条后,说明里就算含 ` / ` 或 `)` 也只是本行内文本,
      // 伪造不出"另一条卖点"——回显≠印字正是确认门要守的契约(对抗审查实测过这两条注入)。
      lines.push("- 卖点(AI 依据图片给的建议,确认后印成一栏多条):");
      for (let i = 0; i < points.length; i++) {
        const p = String(points[i] ?? "").replace(/\s+/g, " ").trim();
        if (!p) continue;
        const d = String(details[i] ?? "").replace(/\s+/g, " ").trim();
        lines.push(d ? `  - ${p} —— ${d}` : `  - ${p}`);
      }
    }
    if (candidates.length) {
      lines.push(`- 卖点可这样补(写数值更可信):${candidates.join(" / ")} —— **直接打字**,如「保温12小时」`);
    }
    if (specs.length) {
      lines.push(`- 参数(来自你的补充):${specs.map((s) => `${s.label} ${s.value}`).join(" · ")}`);
    } else {
      lines.push("- 参数:你还没提供,参数图将留空——**我们不会代填任何规格**");
    }
    // 功能:印的就是这几条,且**只可能**是这几条(候选表之外的名字进不来)
    const functions = data.functions ?? [];
    const funcCandidates = data.functionCandidates ?? [];
    if (functions.length) {
      lines.push(`- 功能(你提到的):${functions.join(" / ")}`);
    }
    if (funcCandidates.length) {
      // 说清判据是"你说了"而不是"我们推断",并指向那排 chips ——
      // 要商家在自由文本里恰好写出我们认得的语素,是把解锁概率押在他的构词上;
      // 点一下是零打字、零歧义,且点了就一定解锁(判据侧有结构断言站岗)。
      lines.push(`- 功能还可以补:${funcCandidates.join(" / ")} —— 下面**点一下**即可,不点的一条都不印`);
    }
    const audience = data.audience ?? [];
    if (audience.length) {
      // 它印在图上 ⇒ 必须回显。措辞点明"AI 建议"与"你可以改",别让商家以为这是我们查证过的事实
      lines.push(`- 适用场合(AI 建议,确认后印成一条场景带):${audience.join(" / ")} —— 不对就直接打字改`);
    }
    if (rejected.length) {
      // 同一条矛盾理由(如口径vs身径)会挂在两行上,只说一遍
      for (const reason of [...new Set(rejected.map((r) => r.reason))]) {
        lines.push(`- ⚠️ 已剔除(未过自洽检查):${reason}`);
      }
    }
    if (missing.length) {
      // 这行的"直接打字"不加粗:同一条信号在一屏里重复发放,两处都会贬值
      lines.push(`- 仍缺:${missing.join(" / ")} —— 直接打字补充就会印上去,不补则该项不出现(不会代填)`);
    }
    const detailCount = data.detailCount ?? 0;
    if (detailCount > 0) {
      lines.push(`- ${photoAllocationLine(detailCount, data.photoAllocation)}`);
    } else {
      lines.push("- **也可以直接再发几张照片**(锁扣/开盖/底部等实拍):第1张会当功能状态参考,第2-3张贴进细节图当插图");
    }
  }

  const locked = data.lockedSlots ?? [];
  if (locked.length) {
    // "不扣积分"不另加粗:heading 本身就是提亮的,粗上加粗看不出来
    lines.push("", `## 🔒 缺输入暂不生成 ${locked.length} 张(这部分不扣积分,补了就解锁)`);
    for (const slot of locked) lines.push(`- ${slot.label}:${slot.ask}`);
  }

  const degraded = data.degradedSlots ?? [];
  if (degraded.length) {
    // 与锁定槽的差别写在 heading 里:那组不扣钱,这组照扣——两组读起来必须一眼分得开
    lines.push("", `## ⤵️ 输入不足已降级 ${degraded.length} 张(这部分照常生成、照常计费)`);
    for (const slot of degraded) lines.push(`- ${slot.from} → 改出「${slot.to}」:${slot.ask}`);
  }

  const fillers = data.fillerSlots ?? [];
  if (fillers.length) {
    // 与降级槽分成两节:降级是"这张换了个样子",补位是"这张本来不该有,是替上面锁着的那几张凑数的"。
    // 两者都照收费,但补料后的结果不同(降级→升级回原图型,补位→整张被真内容顶掉),混在一节里说不清。
    lines.push("", `## 🧩 缺料补位 ${fillers.length} 张(通用展示图,照常生成、照常计费)`);
    // 这里不加粗:紧挨在 heading 底下,heading 本身已提亮,粗上加粗看不出来(同锁定槽那节的先例),
    // 而加粗预算只有五处、且已发满
    lines.push(`- ${fillers.map((f) => f.label).join("、")} —— 补上面缺的那几项,这几张就会换成真内容`);
  }

  // 空行把收尾这组与上面分开:否则"你的补充"会挤进锁定槽清单,读着像是锁定的原因之一
  if (data.userText || !data.hasReference) lines.push("");
  if (data.userText) lines.push(`- 你的补充:${flatten(data.userText)}`);
  if (!data.hasReference) lines.push("⚠️ 未挂参考图,将凭描述生成,主体一致性可能打折");
  lines.push("", `回复「**确认**」开始生成(共 ${data.total} 张,**会消耗积分**),或继续补充要求(仅对话模式)。`);
  return lines.join("\n");
}
