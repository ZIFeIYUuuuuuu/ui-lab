/**
 * 对话框「附件 chip」名册的纯逻辑(客户端用)。
 *
 * 零依赖是有意的:CanvasChatPanel 是客户端组件,从这里 import 只该拉到这一小片,不该顺带把
 * 服务端的选材/拼装逻辑拽进客户端 bundle。MAX_PINNED_DOCS 定义在这个叶子模块、由服务端的
 * materials-context 反向 import —— 单一来源,且方向是"服务端引用客户端安全常量",无环、不污染前端包。
 */

/**
 * 用户一轮能显式点名的附件上限。**单一来源**。
 * 数值 = 服务端节选位上限(EXCERPT_DOCS_MAX):附件挤占的正是环境资料的节选位,不发明新数字。
 * 这是 UX 侧的软闸;真正的强制在服务端 sanitizePinnedIds(客户端可被绕过,服务端才算数)。
 */
export const MAX_PINNED_DOCS = 3;

export interface AttachedDoc {
  /** ProductionMaterial.id;发送时作为 pinnedMaterialIds 传给 agent 路由 */
  id: string;
  /** 文件名,chip 展示与拒收提示用 */
  name: string;
}

export interface AttachPlan {
  next: AttachedDoc[];
  /** 一句话交代为什么没加;null = 加成功或幂等无声 */
  rejectedNote: string | null;
}

/**
 * 往名册里加一份附件。
 * - 按 id 去重:同一份文件重复上传时 /api/materials 走 P2002 返回同一行,同 id 再入册是**幂等**,不是错误。
 * - 满 MAX_PINNED_DOCS 明拒且点名:静默顶替会让用户以为附上了、实际问的是别的文档(反假成功)。
 */
export function planAttachDoc(current: readonly AttachedDoc[], incoming: AttachedDoc): AttachPlan {
  if (current.some((d) => d.id === incoming.id)) {
    return { next: [...current], rejectedNote: null };
  }
  if (current.length >= MAX_PINNED_DOCS) {
    return {
      next: [...current],
      rejectedNote: `一次最多附 ${MAX_PINNED_DOCS} 份资料,《${incoming.name}》未附上;可先移除已有附件再试`,
    };
  }
  return { next: [...current, incoming], rejectedNote: null };
}
