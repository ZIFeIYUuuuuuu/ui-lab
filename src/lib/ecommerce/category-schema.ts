/**
 * 品类 schema v0 — 确认门引导与九图规划的品类知识(先人工维护,不做竞品爬取)。
 *
 * 「缺项该问什么、卖点候选长什么样、功能状态图有没有把握生成」都是品类的事实,
 * 散在各处就会各说各话,统一收口在这里。generic 是无品类兜底:只问最通用的四项,
 * 状态图不敢生成——不知道这件产品"打开/使用"长什么样,编一个使用状态=另一种臆造。
 */

/**
 * 品类场景库(spec §③):默认生活场景跟着品类走。
 *
 * 先前 SCENE_A/B 对所有品类通用,写死「木桌旁」与「书桌+笔记本电脑旁」——
 * 对保温杯成立,对 24 寸行李箱就荒谬(实测真把箱子立在书桌上,像个饭盒)。
 * `APPLIANCE_VENUES` 早已证明「品类换场景库」可行,但它是 subjectKind 特判;
 * 这里把它升格成品类知识的一等字段,新品类照抄一行就能接。
 * 缺省(不写 sceneBank)= 沿用通用 SCENE_A/B,老品类零行为变化。
 */
export interface SceneBank {
  sceneA: string;
  sceneB: string;
}

/**
 * 功能候选(v2 第 1 档)。功能图印的每一个字都来自这张表被商家确认的那几条。
 *
 * ⚠️ **`match` 是语素不是整词**。上一车的教训:拿连写白名单当判据 = 赌用户的构词
 * (商家写「防漏」而候选叫「防漏密封」就匹配不上,他照着话术做了却解不开槽)。
 * 所以判据落在**最短可辨识语素**上,`label` 只决定印在图上长什么样。
 *
 * ⚠️ `icon` 必须是 `compose/icons.ts` 里真实存在的键。图标由候选表指定而不是关键词猜:
 * 表已经知道该配哪个图标,再猜一遍就是把确定的事重新变成不确定的。
 */
export interface FunctionCandidate {
  /** 印在徽章上的短语(≤6 字最好看) */
  label: string;
  /** 触发语素:用户原文包含任一条即视为确认了这条功能 */
  match: string[];
  /** compose/icons.ts 的键 */
  icon: string;
}

export interface CategorySchema {
  id: "drinkware" | "luggage" | "generic";
  /** 品类场景库;缺省=沿用通用 SCENE_A/B */
  sceneBank?: SceneBank;
  /** 确认门缺项建议清单(常缺且商家一问就能给) */
  specLabels: string[];
  /** 卖点补充候选(带 __ 数值空):只进引导文案,绝不自动上图 */
  pointCandidates: string[];
  /** S5 功能状态图的状态描述(英文进 prompt);缺省=品类无把握,该槽锁定 */
  statePrompt?: string;
  /** S5 锁定时向用户要什么 */
  stateAsk: string;
  /**
   * 功能图候选。空数组 = 该品类我们说不出有把握的功能项,功能图一律锁定
   * ——编一条"防漏"出来印上去,正是这条线唯一不做的事。
   */
  functionCandidates?: FunctionCandidate[];
}

const DRINKWARE: CategorySchema = {
  id: "drinkware",
  specLabels: ["容量", "保温时长", "保冷时长", "杯身高度", "身径", "口径", "净重", "材质"],
  pointCandidates: ["保温__小时", "保冷__小时", "一键开盖", "__不锈钢内胆", "防漏密封", "掌心尺寸__ml"],
  statePrompt:
    "shown in its opened, ready-to-drink state — lid flipped open or removed, the drinking opening clearly visible",
  stateAsk: "发一张开盖/使用状态的照片(手机拍即可)",
  functionCandidates: [
    { label: "防漏密封", match: ["防漏", "不漏", "密封"], icon: "leakproof" },
    { label: "冷热双用", match: ["保温", "保冷", "耐高温", "冷热"], icon: "thermal" },
    { label: "可洗碗机", match: ["洗碗机", "可机洗"], icon: "clean" },
    // ⚠️不许写裸数字("304"/"316"/"18-8"):会被「304 元包邮」「型号 316」「18-8 折促销」误命中。
    // 材质语素落在「不锈钢」上 —— 「316不锈钢内胆」照旧命中,而价格里的数字命不中。
    { label: "食品级材质", match: ["食品级", "BPA", "bpa", "不锈钢"], icon: "material" },
  ],
};

const LUGGAGE: CategorySchema = {
  id: "luggage",
  // 高度/宽度 由 sanity-lint 的 readSizeDims 认账(判据只此一份),够解锁 S7 尺寸标注
  specLabels: ["高度", "宽度", "厚度", "容量", "净重", "材质", "轮子", "锁"],
  pointCandidates: ["__寸登机箱", "静音万向轮", "TSA__锁", "硬壳抗压", "干湿分离", "自重__kg"],
  // ⚠️**刻意不给 statePrompt** —— 行李箱的「打开状态」要露出内衬颜色、隔层、网兜、束带,
  // 这些参考图里一个都没有,让模型编=造一件不存在的货,正是本文件头注说的那种臆造。
  // 对比 drinkware 的「掀盖露杯口」:小面积、低信息量形变,风险不是一个量级。
  // 用户给了开箱照(detail_images[0])时,prompt.ts 的照片优先分支照样解锁 S5——「有真图就出,没真图就要图」。
  stateAsk: "发一张开箱(内舱)状态的照片(手机拍即可)",
  functionCandidates: [
    { label: "TSA 海关锁", match: ["TSA", "tsa", "海关锁", "密码锁"], icon: "verified" },
    { label: "静音万向轮", match: ["万向轮", "静音轮", "静音"], icon: "durable" },
    { label: "干湿分离", match: ["干湿分离", "干湿"], icon: "clean" },
    { label: "硬壳抗压", match: ["硬壳", "抗压", "抗摔"], icon: "durable" },
  ],
  // 大件:落地才是它的常态。禁桌面——把 24 寸箱放桌上会当场毁掉尺度可信度。
  sceneBank: {
    sceneA:
      "an airport departure hall, the suitcase standing upright on the floor, soft daylight from tall windows, " +
      "travellers blurred in the background",
    sceneB:
      "a hotel room entryway, the suitcase standing upright on the floor beside the bed, warm ambient lighting",
  },
};

const GENERIC: CategorySchema = {
  id: "generic",
  // 与旧确认门口径一致(原 SUGGESTED_SPEC_LABELS):无品类信息时只敢问这四项
  specLabels: ["容量", "尺寸", "重量", "材质"],
  pointCandidates: [],
  stateAsk: "发一张产品打开/使用状态的照片(手机拍即可)",
  /**
   * 通用功能候选。**没有它,功能图对"除保温杯和行李箱之外的一切商品"永久锁死** ——
   * 九个图位里第 3 格对绝大多数 listing 是死的,而 ask 只会说"这类产品我们没有把握"。
   * 实测:传一张婴儿车,补齐所有照片和参数也只到 8 张,第 9 张在构造上到不了。
   *
   * ⚠️这**不是**"给拿不准的品类编功能"。这四条是**跨品类都成立的物理属性**,
   * 且判据没变:商家原文没提到,一条都不印;提到否定式,照旧整条出局。
   * 我们放宽的只是"我们敢不敢把它列进候选",不是"敢不敢替他说"。
   *
   * 刻意不收「坚固耐用」「轻便易携」这类**形容词**:它们是营销话术不是功能,
   * 印成徽章等于用平台图位替商家说空话,而空话恰恰是竞品那套。
   */
  functionCandidates: [
    { label: "防水防泼", match: ["防水", "防泼", "泼不湿", "IPX", "ipx"], icon: "leakproof" },
    { label: "可折叠收纳", match: ["折叠", "可收", "收纳"], icon: "size" },
    { label: "可拆洗", match: ["可拆洗", "拆洗", "可水洗", "机洗", "易清洁"], icon: "clean" },
    { label: "免工具安装", match: ["免工具", "免安装", "免螺丝", "一秒安装"], icon: "verified" },
  ],
};

const SCHEMAS: Record<string, CategorySchema> = {
  drinkware: DRINKWARE,
  luggage: LUGGAGE,
};

/**
 * 未知/缺省一律落 generic:schema 是引导知识,拿不准宁可少问,不抛错。
 *
 * ⚠️必须用 hasOwn 而不是 `SCHEMAS[id] || GENERIC`:对象字面量的原型是活的,
 * `SCHEMAS["constructor"]` / `["__proto__"]` / `["toString"]` 全是真值,会返回
 * **不是 CategorySchema 的东西**(id/specLabels 皆 undefined),一路渗到确认门渲染成
 * 「功能状态:undefined」,下一个读 `.specLabels.filter` 的消费方直接 TypeError。
 * `category` 是客户端可控字段(route 原样透传 overrides.confirmed_print.category)。
 */
export function getCategorySchema(id: unknown): CategorySchema {
  return typeof id === "string" && Object.prototype.hasOwnProperty.call(SCHEMAS, id) ? SCHEMAS[id] : GENERIC;
}

/** 小句边界:否定/条件的作用域到标点为止 */
const CLAUSE_SPLIT = /[，,。.；;、！!？?\n\r]+/;
/** 紧贴在语素**前面**的否定词。放在语素后面的否定归 CONDITION 管 */
const NEGATION_BEFORE = /[不非无没未免勿别]/;
/** 前窗长度:「本款不带」这类最长四字够用;放太宽会把上一句的否定误算进来 */
const NEGATION_WINDOW = 4;
/**
 * 小句级的条件/排除语:否定或限定出现在语素**之后**,只看前窗抓不住。
 * 「静音只有高配才有」「TSA锁需另购」都属此类。
 */
const CONDITION_IN_CLAUSE = /只有|才有|才配|选配|可选|另购|另配|加购|加钱|需另|高配|不含|除外|仅.{0,3}版/;

/**
 * 商家原文 → 他确认了哪几条功能。**功能图印的每个字都出自这里,判据只此一份。**
 *
 * 确定性匹配,刻意不过 LLM:功能是**选择题**(候选表里选中哪几个),不是抽取题。
 * 让模型去"理解"用户想表达哪些功能,就等于给它一个编造的入口——而这条线的
 * 唯一差异化承诺就是不编造。没提到的功能,一条都不会出现在结果里。
 *
 * 匹配落在 `match` 语素上而不是 `label` 整词:商家写「防漏」而候选叫「防漏密封」时,
 * 整词匹配会让他照着话术做了却解不开槽(上一车「补高度与宽度」那条失信的同款)。
 *
 * ⭐⭐⭐ **但裸 `includes` 比 LLM 更糟** —— 模型至少读得懂「不」字,而 `includes`
 * 会把「这款杯子**不防漏**」「**非**食品级」「静音**只有高配才有**」全判成确认,
 * 直接把商家亲口否认的功能印上架(对抗审查实测 7 条输入 7 条全中)。故两道判定:
 * ① 语素**紧邻前窗**出现否定词 ⇒ 该次命中作废(前窗而非整句:「不漏」本身就是语素,
 *    按"整句含不字就毙"会把商家最自然的写法也毙掉);
 * ② 所在**小句**出现条件/排除语 ⇒ 该次命中作废(否定跟在语素后面的情形)。
 *
 * ⭐ **一处否认就整条出局**,不看别的小句怎么夸。漏报的代价是商家改写一句,
 * 误报的代价是他拿着我们编的功能去上架 —— 两者不对称,所以 fail-closed。
 */
export function matchFunctions(categoryId: unknown, userText: string | undefined): FunctionCandidate[] {
  const text = (userText ?? "").trim();
  if (!text) return [];
  const clauses = text.split(CLAUSE_SPLIT).filter((c) => c.trim());
  const candidates = getCategorySchema(categoryId).functionCandidates ?? [];
  // 按候选表顺序返回 ⇒ 同一批输入永远排出同一条徽章带(整套图的样式契约要求确定性)
  return candidates.filter((candidate) => {
    let affirmed = false;
    for (const clause of clauses) {
      const conditioned = CONDITION_IN_CLAUSE.test(clause);
      for (const morpheme of candidate.match) {
        if (!morpheme) continue;
        for (let at = clause.indexOf(morpheme); at >= 0; at = clause.indexOf(morpheme, at + 1)) {
          const before = clause.slice(Math.max(0, at - NEGATION_WINDOW), at);
          if (conditioned || NEGATION_BEFORE.test(before)) return false; // 一处否认即出局
          affirmed = true;
        }
      }
    }
    return affirmed;
  });
}

/**
 * 确认过的功能名 → 真正拿去印的候选项(带图标)。**印字白名单由构造保证**。
 *
 * `confirmed_print.functions` 是客户端原样回传的字符串数组,若直接拿去印,
 * 任何人都能让徽章带上出现「已通过 FDA 认证」这种我们从没说过的话。
 * 这里只认候选表里真实存在的 label,认不出的一律丢弃 —— 与「印字只来自确认门」同一条铁律。
 * 图标也只能从表里取,不接受客户端指定。
 */
export function resolveFunctions(categoryId: unknown, labels: unknown): FunctionCandidate[] {
  if (!Array.isArray(labels)) return [];
  const wanted = new Set(labels.map((l) => String(l ?? "").trim()).filter(Boolean));
  return (getCategorySchema(categoryId).functionCandidates ?? []).filter((c) => wanted.has(c.label));
}

// 中心词约束:必须是「箱/包」本身,不能被「可挂行李箱侧袋」「carry-on friendly bottle」
// 这类**修饰性提及**带偏 —— 旅行场景的杯子几乎必然提到行李箱/登机。
const LUGGAGE_RE = /(行李|拉杆|旅行|登机|万向轮)箱|luggage|suitcase|trolley\s*case|(carry-on|cabin)\s*(bag|case|luggage|suitcase)/i;
const DRINKWARE_RE = /保温杯|保温壶|水杯|水壶|随行杯|吸管杯|bottle|thermos|tumbler|flask|mug|vacuum cup/i;

/**
 * vision 回来的品类字符串 → 白名单化。**判据只此一份**。
 *
 * ⭐ 先前这条判据有两份副本(`service.ts` 与 `plan-preview.ts` 各写一个
 * `x === "drinkware" ? "drinkware" : ...`),新增 luggage 时两处都没跟着改,
 * 结果是**图片驱动的整条路根本判不出 luggage**——传一张行李箱照片出套图,
 * 场景图照样把箱子摆在书桌上,§③ 想修的那个 bug 原封不动。收成一处,加品类只改这里。
 */
export function readVisionCategory(raw: unknown): CategorySchema["id"] | undefined {
  return typeof raw === "string" && Object.prototype.hasOwnProperty.call(SCHEMAS, raw)
    ? (raw as CategorySchema["id"])
    : undefined;
}

/**
 * 关键词兜底判品类(vision 判定缺席时用)。判据只此一份,别处不许再抄正则。
 *
 * ⚠️两条正则**会同时命中**:「旅行保温杯,可挂行李箱侧袋」「登机箱专用折叠水壶」
 * 「行李箱,内含保温杯收纳位」—— 旅行场景的杯子几乎必然提到箱子,反之亦然。
 * 靠「先测谁」或「谁先出现」定胜负都是错的:中文中心语后置(「登机箱专用折叠**水壶**」
 * 主体在末尾),而「**行李箱**,内含保温杯收纳位」主体在开头,位置给不出一致的信号。
 *
 * 所以同时命中一律落 **generic** —— 与本文件的信条一致:拿不准宁可少问。
 * 代价只是拿到中性场景与四项通用缺项;而判错的代价是给保温杯推荐「静音万向轮」
 * 这类卖点候选、把杯子摆到机场地面,正是我们对外批评竞品的那件事。
 * 本函数只是兜底:主路径是 vision 判定(readVisionCategory),那条已认得行李箱。
 */
export function detectCategoryByKeyword(text: string | undefined): CategorySchema["id"] {
  if (!text) return "generic";
  const isLuggage = LUGGAGE_RE.test(text);
  const isDrinkware = DRINKWARE_RE.test(text);
  if (isLuggage && isDrinkware) return "generic";
  if (isLuggage) return "luggage";
  return isDrinkware ? "drinkware" : "generic";
}
