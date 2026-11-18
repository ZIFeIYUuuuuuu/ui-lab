"use client";

/**
 * /api/compliance/ai-label 的前端薄封装。首次进入弹窗与个人中心设置节共用同一对读写,
 * 免得两处各写一遍、语义慢慢分叉。
 *
 * 读用 fetch + authHeaders 而不是 authFetch:authFetch 撞 401 会直接 logout(),
 * 一个后台状态读把用户踢下线是本末倒置(口播那车记过这条教训)。代价是 401 与网络故障
 * 在客户端得自己分清,所以这里把结局分成 unauthorized / recoverable-error 两支带出去,
 * 而不是笼统回一个 false——混作一支的后果见 ai-label-consent-state.ts 的头注释。
 * 写用 authFetch:那是用户主动动作,会话真过期就该走登出重登。
 */
import { authFetch, authHeaders } from "@/store/auth";
import { AI_LABEL_DOC_VERSION } from "@/lib/compliance/ai-label-doc";
import type { RemoteAiLabelState, RemoteReadOutcome } from "./ai-label-consent-state";

export type FetchStateResult =
  | { ok: true; state: RemoteAiLabelState }
  | { ok: false; read: Exclude<RemoteReadOutcome, "pending"> };

export async function fetchAiLabelState(): Promise<FetchStateResult> {
  try {
    const res = await fetch("/api/compliance/ai-label", { headers: authHeaders() });
    if (res.status === 401) return { ok: false, read: "unauthorized" };
    if (!res.ok) return { ok: false, read: "recoverable-error" };
    const data = (await res.json()) as { needsConsent?: unknown; optOut?: unknown };
    if (typeof data.needsConsent !== "boolean" || typeof data.optOut !== "boolean") {
      return { ok: false, read: "recoverable-error" };
    }
    return { ok: true, state: { needsConsent: data.needsConsent, optOut: data.optOut } };
  } catch {
    return { ok: false, read: "recoverable-error" };
  }
}

export type SaveResult =
  | { ok: true }
  | {
      ok: false;
      reason: string;
      /** 须知已改版:得让用户刷新重看新条款再同意,不是单纯报个错 */
      stale: boolean;
    };

export async function saveAiLabelPreference(optOut: boolean): Promise<SaveResult> {
  try {
    const res = await authFetch("/api/compliance/ai-label", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ optOut, docVersion: AI_LABEL_DOC_VERSION }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string; code?: string };
    if (!res.ok) {
      // stale 只认服务端给的 code,不拿 422 反推:422 还装着「账号异常」,
      // 反推会让被停用的用户对着「请刷新页面重新确认」刷到天荒地老。
      return {
        ok: false,
        reason: data.error || `保存失败(HTTP ${res.status})`,
        stale: data.code === "doc_version_stale",
      };
    }
    return { ok: true };
  } catch {
    return { ok: false, reason: "网络异常,保存失败,请重试", stale: false };
  }
}
