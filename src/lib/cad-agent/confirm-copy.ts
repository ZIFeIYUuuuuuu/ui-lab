/** 参数化 CAD 的确认入口固定为页面按钮,服务端与客户端共用同一套话术判据。 */
export const CAD_CONFIRM_BUTTON = "「确认出件」";

const CONFIRM_ASK_RE = /请(?:你|我)?(?:在(?:下方)?输入框)?(?:回复|回|打)「?确认」?/g;
const CONFIRM_ASK_FALLBACK_RE = /(?:在(?:下方)?输入框)?(?:回复|回|打)「?确认」?/g;
const CONFIRM_ASK_DETECT_RE =
  /请(?:你|我)?(?:在(?:下方)?输入框)?(?:回复|回|打)「?确认」?|(?:在(?:下方)?输入框)?(?:回复|回|打)「?确认」?/;

/** 模型把“请回复确认”写进正文时统一改口为按钮。 */
export function normalizeCadConfirmAsk(text: string): string {
  return text
    .replace(CONFIRM_ASK_RE, `请点击${CAD_CONFIRM_BUTTON}`)
    .replace(CONFIRM_ASK_FALLBACK_RE, `点击${CAD_CONFIRM_BUTTON}`);
}

/** 只认明确的“叫用户打字确认”话术,不拿普通“确认”二字乱触发按钮门。 */
export function asksForTextConfirmation(text: string): boolean {
  return CONFIRM_ASK_DETECT_RE.test(text);
}

const PURE_CONFIRM_RE = /^(?:确认出件|确认下单|确认建模|开始建模|确认|确定)[\s，,、。.!！~]*$/;

/** 用户是否明确执行了确认动作。只有这一种输入允许直接触发收费出件。 */
export function isPureCadConfirmation(text: string): boolean {
  return PURE_CONFIRM_RE.test(text.trim());
}

export function shouldShowCadConfirmGate(input: {
  awaitingConfirmation: boolean;
  asksForTextConfirmation: boolean;
  confirmationLocked: boolean;
}): boolean {
  if (input.confirmationLocked) return false;
  if (!input.awaitingConfirmation && !input.asksForTextConfirmation) return false;
  return true;
}
