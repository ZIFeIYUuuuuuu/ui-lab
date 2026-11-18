/**
 * AI 标识须知的**纯判据**:文案版本、要不要弹。
 *
 * 为什么单独一个文件、且这里一行 import 都不许有:弹窗、个人中心设置节这些 "use client"
 * 组件要读 AI_LABEL_DOC_VERSION。若它们去 import 隔壁 ai-label.ts,就会顺着
 * `@/lib/db` 把 `new PrismaClient()` 拖进浏览器包(@prisma/client 的 browser 入口带着
 * 全部模型名与列名,含 passwordHash),而且不会当场报错——它只在属性访问时才抛,
 * 等于埋一颗哑弹。判据与落库分开放,客户端只碰得到判据。
 */

/**
 * 须知文案版本。**改动条款正文(AiLabelTerms.tsx)里任何一条就必须改它**——
 * 同意是对具体文案的同意,文案变了旧同意就不再覆盖新内容,老用户会被重新问一次。
 */
export const AI_LABEL_DOC_VERSION = "2026-07-27";

export interface AiLabelState {
  /** 首次同意须知的时刻(只写一次) */
  consentAt: Date | null;
  /** 当时同意的文案版本 */
  consentVersion: string | null;
  /** 当前水印偏好:true=用户已承诺并要求去除显式水印 */
  optOut: boolean;
  /** 要不要弹须知 */
  needsConsent: boolean;
  /** 当前文案版本,前端提交同意时须原样带回(防旧页面回放旧文案的同意) */
  docVersion: string;
}

/**
 * 要不要弹须知。判据是「有没有按**当前版本**完整同意过」——
 * 时刻与版本缺任何一个都当没同意过,宁可多弹一次,也不能假装告知过。
 */
export function needsAiLabelConsent(state: { consentAt: Date | null; consentVersion: string | null }): boolean {
  if (!state.consentAt || !state.consentVersion) return true;
  return state.consentVersion !== AI_LABEL_DOC_VERSION;
}
