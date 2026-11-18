/**
 * tick-and-fill 快捷条的输入框文本操作 — 纯函数,可单测。
 *
 * ⭐ 这一层存在的理由就是它出过事:初版把逻辑写成组件里的 `setInput(candidate)`,
 * 理由是"本仓没装 jsdom、组件测不了,所以这段不许有逻辑"。但"没有逻辑"在这里
 * 等于**覆盖**:点第二个候选会把用户刚填好的「保温12小时」冲掉,而「确认生成」
 * 更是在提交那一刻把整框字换成"确认"——用户的料在最需要它的时刻被静默丢弃。
 * 这个功能的全部意义是攒**多条**卖点,覆盖式写法由构造上做不到这件事。
 *
 * 正确的应对不是"组件测不了所以别写逻辑",而是**把逻辑挪到测得了的地方**。
 * 组件只留 setState + 光标两行,判断全在这里,并配了会红的测试。
 */

/** 输入框按行读:一行一条卖点(与印字侧 points 的粒度一致) */
function lines(text: string): string[] {
  return text.split("\n").map((l) => l.trim()).filter(Boolean);
}

/**
 * 点候选 = 追加一行,**绝不覆盖**已有内容。
 * 同一条已经在里面就不重复添加(用户还没填的那条本来就在)。
 */
export function appendCandidate(current: string, candidate: string): string {
  const add = candidate.trim();
  if (!add) return current;
  const existing = lines(current);
  if (!existing.length) return add;
  if (existing.includes(add)) return existing.join("\n");
  return [...existing, add].join("\n");
}

const CONFIRM = "确认";

/**
 * 确认生成 = 在末尾补一行「确认」,**连同用户填的卖点一起发出去**。
 * 旧版在这里 setInput("确认"),等于替用户把他刚写的料删干净——
 * 宁可多发几个字,也不能吞掉他打的字。
 */
export function appendConfirm(current: string): string {
  const existing = lines(current);
  if (!existing.length) return CONFIRM;
  if (existing[existing.length - 1] === CONFIRM) return existing.join("\n");
  return [...existing, CONFIRM].join("\n");
}

/**
 * 最后一处 `__` 占位符的区间,组件据此选中它,用户直接打数字就替换掉。
 * 取**最后**一个:刚追加的那条在末尾,前面的通常已经填好了,别把光标送回去。
 */
export function firstPlaceholderRange(text: string): [number, number] | null {
  const at = text.lastIndexOf("__");
  return at < 0 ? null : [at, at + 2];
}
