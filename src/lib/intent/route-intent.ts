/**
 * 首页一句话 → 去哪个工作台。**纯函数、同步、零依赖**,所以首页不需要防抖。
 *
 * 判别的信号在**动作**上,不在**对象**上:「做个视频」是生成(画布),「剪个视频」是剪辑(剪辑中心),
 * 名词「视频」两边都出现。所以跨轴词一票不投 —— 让它们投票就是把噪声当信号。
 */
export type IntentDest = "canvas" | "video-studio" | "model3d";

/**
 * 投票词。拉丁词用带词边界的正则(免得撞进更长的英文单词),中文直接子串匹配(中文无词边界)。
 *
 * ⚠️**别把整词连写当判据**。初版剪辑轴写的是 `剪辑/剪成/剪一/剪个` 这种「剪+特定后字」的白名单,
 * 终审用 35 条自造真实语料实测:14 条剪辑意图只判对 3 条 ——「我想剪视频」「剪短一点」「把开头剪掉」
 * 「剪出精彩片段」全部一票不命中、静默落回画布。连写白名单看着像在枚举说法,实际是在赌用户的构词。
 * 现在改成**按语素**判:「剪」这个动作本身投票,再用否定前瞻排掉真正属于画布的那几个词
 * (剪影/剪纸/剪裁/剪贴 都是平面活儿)。同理「拼」「调色」也按语素收。
 */
const VOTES: Record<IntentDest, readonly (string | RegExp)[]> = {
  model3d: [
    "三维", "建模", "手板", "打样", "零件", "结构件", "壁厚", "倒角", "圆角", "外壳", "底座", "模型",
    /\b3d\b/, /\bstep\b/, /\bstl\b/, /\bcad\b/,
  ],
  "video-studio": [
    // 「剪」这一族只给 1 票(剪辑/剪掉/剪短/剪视频/粗剪/混剪 同源,不该按写法多拿票)
    /剪(?!影|纸|裁|刀|贴)/,
    /拼(接|成|一|到)/,
    /调[了一下]?色/,
    // 「合成」在本产品里两义:合成视频 vs 合成图片。只有近旁出现视频语素时才算剪辑意图,
    // 否则「把这两张图合成一张」会被判去剪辑中心。
    /(视频|片段|素材|镜头|片子)[^，。]{0,8}合成|合成[^，。]{0,8}(视频|片子|成片)/,
    "成片", "卡点", "字幕", "时间线", "转场", "配乐", "配音", "背景音乐",
  ],
  canvas: [
    "主图", "场景图", "详情页", "海报", "种草", "上新", "卖点图", "脚本", "文案", "封面", "白底图", "套图",
    // 「出张图 / 出一套渲染图 / 做个爆炸图」这类中间夹着定语的说法。
    // 只认连写的 `出图` 会让「帮这个零件出一套渲染图」被 3D 轴单方面拿走(终审实测)。
    /[出做][一两几]?[张幅套份组个]?[^，。]{0,4}图/,
    /\bbanner\b/,
  ],
};

const DESTS = ["model3d", "video-studio", "canvas"] as const;

function countVotes(haystack: string, tokens: readonly (string | RegExp)[]): number {
  let hits = 0;
  for (const token of tokens) {
    // 数的是**命中的不同投票词个数**,不是出现次数:复读一个词不该压过另一条轴的真信号
    if (typeof token === "string" ? haystack.includes(token) : token.test(haystack)) hits += 1;
  }
  return hits;
}

export function classifyIntent(text: string): IntentDest {
  const haystack = text.toLowerCase();
  const scored = DESTS.map((dest) => ({ dest, score: countVotes(haystack, VOTES[dest]) }));
  const top = Math.max(...scored.map((entry) => entry.score));
  if (top === 0) return "canvas"; // 谁都没命中
  const winners = scored.filter((entry) => entry.score === top);
  // 任何平票都倒向 canvas:它是最宽的一支,也是改造前的既有行为。
  // 反向规则(如「3D 优先」)会把「给这个零件出一套主图」判去 3D,那是明确的误伤。
  return winners.length === 1 ? winners[0].dest : "canvas";
}

// ————————————————————————————— 首页那个框的选择状态 —————————————————————————————

/** 首页那个框的全部状态:打的字 + 用户是否手动改过去处。 */
export interface IntentPick {
  text: string;
  /** null = 跟自动判定走 */
  override: IntentDest | null;
}

export const EMPTY_INTENT_PICK: IntentPick = { text: "", override: null };

/**
 * 打字。清空输入时把手动改选一并复位 —— 不复位的话,用户改过一次之后
 * 这个框对任何新句子都只会去那一个地方,自动判定等于永久失效。
 * 判「空」用 trim:全选删到只剩空格与真的删光,不该有两种命运。
 */
export function typeIntentText(pick: IntentPick, text: string): IntentPick {
  return { text, override: text.trim() ? pick.override : null };
}

/** 手动改选:锁定去处,之后继续打字不再被自动判定覆盖。 */
export function pickIntentDest(pick: IntentPick, dest: IntentDest): IntentPick {
  return { ...pick, override: dest };
}

/** 当前去处 = 手动改选优先,否则自动判定。 */
export function intentDestOf(pick: IntentPick): IntentDest {
  return pick.override ?? classifyIntent(pick.text);
}

/**
 * 首页提交:先寄存交接,**再**建项目进目标工作台。
 *
 * 抽成注入依赖的纯逻辑不是洁癖 —— 本仓 vitest 无 jsdom,写在组件事件处理里的东西一行都测不到,
 * 而「交接寄给的是判出来的那个去处」正是整条路由最容易悄悄退化回写死 canvas 的地方。
 *
 * 顺序是硬要求:登录门在建项目内部(匿名会弹登录并在登录后重跑),先建后寄会把交接丢在门外。
 */
export async function submitIntentPick(
  pick: IntentPick,
  deps: {
    setHandoff: (dest: IntentDest, text: string) => void;
    createInto: (dest: IntentDest) => Promise<void> | void;
  },
): Promise<void> {
  const brief = pick.text.trim();
  if (!brief) return;
  const dest = intentDestOf(pick);
  deps.setHandoff(dest, brief);
  await deps.createInto(dest);
}

export const INTENT_DEST_LABEL: Record<IntentDest, string> = {
  canvas: "去无限画布",
  "video-studio": "去剪辑中心",
  model3d: "去 3D 入口",
};
