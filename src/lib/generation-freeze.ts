/**
 * 生成能力临时冻结闸 —— 除豁免角色外,全平台暂停「产出」。
 *
 * 三层部署,各管一件事,互为冗余(摘掉任意一层其余两层仍能拦住):
 *   L1 路由层  → 用户看到人话(503 + error 文案)
 *   L2 出口层  → 供应商一分钱不花(fail-closed:不带 requester 就拒)
 *   L3 charge  → 冻结期一分积分扣不掉(全仓唯一天然握有 userId 的扣费原语)
 *
 * 为什么不能只钉一层:`canvas/[id]/generate` 的融合分支**直连 provider**、
 * 绕过 `imageGenerationService.generate`(该文件自带注释承认),单靠 L2 会漏;
 * 而 L1 靠人肉枚举路由,这类清单历史上漏过。
 *
 * 开关是**运行时 env**,不是 NEXT_PUBLIC_ —— 恢复只要改 env + 重启,不必重新发车。
 */
import { isSuperAdmin } from "@/lib/auth/roles";

/** 全站唯一文案。按钮、提示条、服务端响应共用这一个串。 */
export const GENERATION_FROZEN_TEXT = "正在开发中";

/** 被冻结的六项「产出」。AI 对话/文案/图片理解不在内 —— 冻了它们等于停服。 */
export const FROZEN_CAPABILITIES = ["image", "video", "model3d", "narration", "render", "cad"] as const;
export type GenerationCapability = (typeof FROZEN_CAPABILITIES)[number];

export class GenerationFrozenError extends Error {
  readonly code = "generation_frozen" as const;
  /**
   * 用 503(服务暂时不可用)而非 403:403 语义是「你没权限」,而这里是「功能没开放」,
   * 且产品明确要求界面不出现 403。更不能用 401 —— authFetch 见 401 会直接把用户登出。
   */
  readonly httpStatus = 503 as const;
  constructor(readonly capability: GenerationCapability | "unknown") {
    super(GENERATION_FROZEN_TEXT);
    this.name = "GenerationFrozenError";
  }
}

/**
 * 冻结开关。**未设置 = 冻结**(fail-closed)。
 *
 * 理由是两种故障的可见性不对称:静默解冻是**无声**故障(照常烧供应商的钱、没人发现),
 * 冻结是**有声**故障(用户立刻看见文案)。所以默认落在有声那侧。
 * 只认精确的 "off"(大小写/首尾空格容忍),别的一律冻结 —— 不猜调用方意图。
 */
export function isGenerationFrozen(): boolean {
  return (process.env.GENERATION_FREEZE || "").trim().toLowerCase() !== "off";
}

/**
 * 冻结期仍可产出的角色。默认只有 super_admin;`GENERATION_ALLOW_ROLES` 逗号分隔可放开。
 * env 没配、或配成空白/全逗号时**回落到默认**,绝不回落成「放开所有人」。
 */
export function roleMayGenerate(role: string | null | undefined): boolean {
  const allowed = (process.env.GENERATION_ALLOW_ROLES || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (allowed.length === 0) return isSuperAdmin(role);
  return !!role && allowed.includes(role);
}

/**
 * 布尔形态的同一判定。给「不抛错、而是返回失败对象」的调用点用 ——
 * 典型是画布 agent 的工具:对话本身没被冻结,工具不可用应当由大脑**如实转告**用户,
 * 而不是让整轮对话炸掉。
 */
export function isGenerationBlocked(role: string | null | undefined): boolean {
  return isGenerationFrozen() && !roleMayGenerate(role);
}

/** 冻结期非豁免角色 → 抛 GenerationFrozenError。解冻后恒放行。 */
export function assertGenerationAllowed(
  role: string | null | undefined,
  capability: GenerationCapability | "unknown"
): void {
  if (!isGenerationFrozen()) return;
  if (roleMayGenerate(role)) return;
  throw new GenerationFrozenError(capability);
}

/**
 * 路由层专用断言 —— 冻结时**抛一个 503 Response**,而不是抛 Error。
 *
 * 为什么是 Response:本仓路由的鉴权短路范式就是 `throw Response.json(...)`
 * (见 requireAuth / requirePlatformAdmin),而每条生成路由的 catch 里都已经有
 * `if (error instanceof Response) return error`。顺着这个既有定式走,挂闸只需在
 * requireAuth 之后插**一行**,不必去动 8 条路由各不相同的 catch 结构 ——
 * 改动面越小,和并发会话撞车的概率越低。
 *
 * 服务层(L2/L3)仍然抛 GenerationFrozenError:那里没有 HTTP 语境。
 */
export function assertGenerationAllowedInRoute(
  role: string | null | undefined,
  capability: GenerationCapability
): void {
  if (!isGenerationFrozen()) return;
  if (roleMayGenerate(role)) return;
  throw Response.json(frozenResponseBody(), { status: 503 });
}

/**
 * 统一响应体。**必须恒带 `error`** —— 前端只在 error 缺失时才去拼状态码,
 * 带上它,界面就永远不会显示 503 这个数字。
 */
export function frozenResponseBody(): { error: string; code: "generation_frozen" } {
  return { error: GENERATION_FROZEN_TEXT, code: "generation_frozen" };
}
