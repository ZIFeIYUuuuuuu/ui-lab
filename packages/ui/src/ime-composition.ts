/**
 * 输入法(IME)合成期的按键守卫。
 *
 * 根因:输入法是键盘与输入框之间的一层「合成态」。合成进行时,按键属于输入法
 * 而不属于应用——中日韩输入法正是用 Enter 选词上屏。应用若不加区分地把这一下
 * 当成「提交」,就会一次回车既选词又发送(macOS 实测:选中候选「Facebook」的
 * 同时把它发了出去)。
 *
 * 浏览器为此给了两个信号,必须都看:
 *  - `isComposing`:标准信号,compositionstart 到 compositionend 之间为 true;
 *  - `keyCode === 229`:遗留哨兵值,表示「这个键正在被输入法处理」。
 *
 * 只看 `isComposing` 不够。各浏览器 compositionend 与 keydown 的先后并不一致:
 * compositionend 先触发的那些(Safari/macOS 一路),到 keydown 时 isComposing
 * 已经落回 false,此时只有 229 还认得出这是上屏键。两个都查才能覆盖两种顺序。
 *
 * 不止回车:Esc 也被输入法用来关候选词面板,同样要过 `isImeCompositionKey`,
 * 否则「关候选词」会被当成「取消编辑」,把用户刚打的字丢掉。
 *
 * 已知代价:Android Chrome + Gboard 上真实回车也可能报 229,那里回车会失灵。
 * 本产品是桌面端,暂按已知取舍处理;真要上移动端就得改用 compositionend 时间戳。
 */

/** 守卫只关心这几个字段;React 合成事件与原生 KeyboardEvent 都满足此形状。 */
export interface ImeGuardableKeyEvent {
  key?: string;
  shiftKey?: boolean;
  keyCode?: number;
  isComposing?: boolean;
  nativeEvent?: { isComposing?: boolean; keyCode?: number };
}

/** 这一下按键是否属于输入法(合成中或正在上屏),属于则应用必须放行不处理。 */
export function isImeCompositionKey(event: ImeGuardableKeyEvent): boolean {
  if (event.isComposing === true) return true;
  if (event.nativeEvent?.isComposing === true) return true;
  if (event.keyCode === 229) return true;
  if (event.nativeEvent?.keyCode === 229) return true;
  return false;
}

/**
 * 这一下是否为「用户真的按了回车」:输入法的回车一律不算。
 *
 * 给不区分 Shift 的单行输入框用(Shift+Enter 在单行框里没有独立语义)。
 * 所有 Enter 提交的输入框都应走这里,而不是各自写 `key === "Enter"`,
 * 这样守卫跟着语义走,新增输入框时不会漏掉。
 */
export function isEnterKey(event: ImeGuardableKeyEvent): boolean {
  if (isImeCompositionKey(event)) return false;
  return event.key === "Enter";
}

/**
 * 这一下是否为「用户意图提交」的回车:输入法的回车、以及 Shift+Enter 都不算。
 *
 * 给多行输入框用——那里 Shift+Enter 是换行,必须与提交区分开。
 */
export function isPlainEnterSubmit(event: ImeGuardableKeyEvent): boolean {
  return isEnterKey(event) && event.shiftKey !== true;
}
