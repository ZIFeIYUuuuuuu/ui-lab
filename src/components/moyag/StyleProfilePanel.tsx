"use client";

/**
 * 个人中心「AI 对你的审美理解」面板。
 *
 * 展示 AI 从你的历史创作里蒸馏出的审美偏好,分两栏:
 *   - 已生效(active):已注入到后续生成里,真正在影响出图。
 *   - 观察中(shadow):证据还在积累,够 3 条且跨 2 个自然日才晋升为已生效。
 * 支持两种纠错(对应 /api/user/style-profile 的 PATCH / DELETE):
 *   - 改写:把这条改成你自己的说法(立即转已生效、来源标记为你本人)。
 *   - 删除:不再学这条(留墓碑,历史证据不会把它重新学回来)。
 *
 * 读走 fetch + authHeaders(不用 authFetch:一个后台状态读不该因 401 把用户踢下线);
 * 写是用户主动动作,走 authFetch,会话真过期就该走登出重登。与 AiLabelSettingsPanel 同源idiom。
 */
import { useCallback, useEffect, useState } from "react";
import { Loader2, Pencil, Trash2, Check, X, Palette, RotateCcw } from "@/components/moyag/icons";
import { ThinkingPill } from "@/components/moyag/fx/ThinkingOrb";
import { toast } from "sonner";
import { authFetch, authHeaders } from "@/store/auth";

interface StyleFact {
  id: string;
  category: string;
  content: string;
  status: "shadow" | "active" | "superseded" | "rejected";
  source: string;
  evidenceCount: number;
  firstObservedAt: string;
  lastObservedAt: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  color: "配色",
  composition: "构图",
  style: "风格",
  subject: "主体",
  model: "模型",
  wording: "表达",
};

const PROMOTE_MIN_EVIDENCE = 3;

// 与后端 facts.ts cstDay 对齐:按 UTC+8 自然日切分,跨 2 天是晋升的第二道闸
function cstDay(iso: string): number {
  return Math.floor((new Date(iso).getTime() + 8 * 3600 * 1000) / 86400000);
}

function categoryLabel(category: string): string {
  return CATEGORY_LABELS[category] ?? category;
}

export function StyleProfilePanel() {
  const [facts, setFacts] = useState<StyleFact[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  // 删除是软删墓碑、rejected 永不复活 → 破坏性且无 API 撤销路径,故要二次确认
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  // 每条独立 busy:一条在写时不冻结其它条,也不会被邻条的 finally 提前解冻
  const [busyIds, setBusyIds] = useState<Set<string>>(() => new Set());
  const setBusy = (id: string, on: boolean) =>
    setBusyIds((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch("/api/user/style-profile", { headers: authHeaders() });
        if (!alive) return;
        if (!res.ok) {
          setFailed(true); // 含 401:面板本就只在已登录的个人中心渲染,落定露重试入口而非空转
          return;
        }
        const data = (await res.json()) as StyleFact[];
        setFacts(Array.isArray(data) ? data : []);
        setFailed(false);
      } catch {
        if (alive) setFailed(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, [reloadNonce]);

  const reload = useCallback(() => {
    setEditingId(null); // 别把旧草稿带过刷新,免得重挂到同 id 上
    setDraft("");
    setFacts(null);
    setFailed(false);
    setReloadNonce((n) => n + 1);
  }, []);

  const startEdit = (fact: StyleFact) => {
    setEditingId(fact.id);
    setDraft(fact.content);
  };
  const cancelEdit = () => {
    setEditingId(null);
    setDraft("");
  };

  const saveEdit = async (fact: StyleFact) => {
    const content = draft.trim();
    if (!content) {
      toast.error("内容不能为空");
      return;
    }
    if (content.length > 200) {
      toast.error("内容不得超过 200 字符");
      return;
    }
    if (content === fact.content) {
      cancelEdit();
      return;
    }
    setBusy(fact.id, true);
    try {
      const res = await authFetch(`/api/user/style-profile/${fact.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      if (res.ok) {
        // PATCH 只改这一条(不接管同类兄弟,那是 distiller 晋升路径才做的),乐观合并即准
        const updated = (await res.json()) as StyleFact;
        setFacts((prev) =>
          (prev ?? []).map((f) => (f.id === fact.id ? { ...f, ...updated } : f))
        );
        toast.success("已按你的说法更新");
        cancelEdit();
      } else if (res.status === 409) {
        toast.error("已有一条相同的偏好");
      } else if (res.status === 404) {
        // 已被并发删除/接管:重试也永远 404,直接撤下这张卡而不是请用户白试
        setFacts((prev) => (prev ?? []).filter((f) => f.id !== fact.id));
        toast.error("这条偏好已不存在");
        cancelEdit();
      } else {
        const msg = await res.json().catch(() => null);
        toast.error(msg?.error ?? "更新失败,请重试");
      }
    } catch {
      toast.error("网络异常,请重试");
    } finally {
      setBusy(fact.id, false);
    }
  };

  const remove = async (fact: StyleFact) => {
    setConfirmingId(null);
    setBusy(fact.id, true);
    try {
      const res = await authFetch(`/api/user/style-profile/${fact.id}`, { method: "DELETE" });
      if (res.ok) {
        setFacts((prev) => (prev ?? []).filter((f) => f.id !== fact.id));
        toast.success("已删除,今后不再学这条");
      } else if (res.status === 404) {
        // 已不存在:撤下卡片即可,重试也是 404
        setFacts((prev) => (prev ?? []).filter((f) => f.id !== fact.id));
        toast.error("这条偏好已不存在");
      } else {
        const msg = await res.json().catch(() => null);
        toast.error(msg?.error ?? "删除失败,请重试");
      }
    } catch {
      toast.error("网络异常,请重试");
    } finally {
      setBusy(fact.id, false);
    }
  };

  // superseded 是已被同类新偏好接管的历史,不进两栏(GET 会带回,前端过滤)
  const active = (facts ?? []).filter((f) => f.status === "active");
  const shadow = (facts ?? []).filter((f) => f.status === "shadow");

  const renderCard = (fact: StyleFact) => {
    const isEditing = editingId === fact.id;
    const isConfirming = confirmingId === fact.id;
    const busy = busyIds.has(fact.id);
    const evidenceReady = fact.evidenceCount >= PROMOTE_MIN_EVIDENCE;
    const daysReady = cstDay(fact.lastObservedAt) > cstDay(fact.firstObservedAt);
    return (
      <li
        key={fact.id}
        className="rounded-xl border border-border bg-background/40 p-3 flex flex-col gap-2"
      >
        <div className="flex items-start gap-2">
          <span className="shrink-0 mt-0.5 text-[11px] font-medium px-1.5 py-0.5 rounded-md border border-[#C94E58]/40 text-[#E87D70]">
            {categoryLabel(fact.category)}
          </span>
          {isEditing ? (
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={2}
              maxLength={200}
              autoFocus
              className="flex-1 resize-y max-w-full rounded-md border border-border bg-background px-2 py-1 text-sm outline-none focus:border-[#C94E58]"
            />
          ) : (
            <p className="flex-1 text-sm leading-relaxed">{fact.content}</p>
          )}
          <div className="shrink-0 flex items-center gap-1">
            {isEditing ? (
              <>
                <button
                  onClick={() => saveEdit(fact)}
                  disabled={busy}
                  title="保存"
                  className="size-7 rounded-md flex items-center justify-center text-[#C94E58] hover:bg-[#C94E58]/10 disabled:opacity-50"
                >
                  {busy ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
                </button>
                <button
                  onClick={cancelEdit}
                  disabled={busy}
                  title="取消"
                  className="size-7 rounded-md flex items-center justify-center text-muted-foreground hover:bg-muted disabled:opacity-50"
                >
                  <X className="size-4" />
                </button>
              </>
            ) : isConfirming ? (
              <>
                <button
                  onClick={() => remove(fact)}
                  disabled={busy}
                  title="确认删除"
                  className="h-7 px-2 rounded-md flex items-center gap-1 text-xs text-white bg-[#C94E58] hover:bg-[#E87D70] disabled:opacity-50"
                >
                  {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Check className="size-3.5" />}
                  删除
                </button>
                <button
                  onClick={() => setConfirmingId(null)}
                  disabled={busy}
                  title="取消"
                  className="size-7 rounded-md flex items-center justify-center text-muted-foreground hover:bg-muted disabled:opacity-50"
                >
                  <X className="size-4" />
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => startEdit(fact)}
                  disabled={busy}
                  title="改成你的说法"
                  className="size-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-[#C94E58] hover:bg-[#C94E58]/10 disabled:opacity-50"
                >
                  <Pencil className="size-3.5" />
                </button>
                <button
                  onClick={() => setConfirmingId(fact.id)}
                  disabled={busy}
                  title="删除,不再学这条"
                  className="size-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-[#C94E58] hover:bg-[#C94E58]/10 disabled:opacity-50"
                >
                  {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
                </button>
              </>
            )}
          </div>
        </div>
        {fact.status === "shadow" && !isConfirming && !isEditing && (
          <div className="pl-1 text-[11px] text-muted-foreground">
            晋升进度:证据 {Math.min(fact.evidenceCount, PROMOTE_MIN_EVIDENCE)}/{PROMOTE_MIN_EVIDENCE}
            {evidenceReady ? "(已够)" : ""} · 跨天{daysReady ? "已满足" : "需到第二天再出现一次"}
          </div>
        )}
        {fact.status === "active" && fact.source === "user" && !isEditing && (
          <div className="pl-1 text-[11px] text-[#E87D70]">你亲自确认的偏好</div>
        )}
      </li>
    );
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="flex items-center gap-2 mb-1">
        <Palette className="size-5 text-[#C94E58]" />
        <h2 className="font-bold">AI 对你的审美理解</h2>
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed mb-4">
        AI 会从你的历史创作里慢慢总结你的审美偏好,并在后续生成时参考。你可以随时改写或删除——你的纠正说了算。
      </p>

      {facts === null && !failed && (
        <div className="py-4"><ThinkingPill size="sm" label="Analyzing…" /></div>
      )}

      {failed && (
        <div className="flex items-center justify-between gap-3 py-4">
          <span className="text-sm text-muted-foreground">读取失败</span>
          <button
            onClick={reload}
            className="inline-flex items-center gap-1.5 text-sm text-[#C94E58] hover:text-[#E87D70]"
          >
            <RotateCcw className="size-3.5" /> 重试
          </button>
        </div>
      )}

      {facts !== null && !failed && active.length === 0 && shadow.length === 0 && (
        <p className="text-sm text-muted-foreground py-4">
          还没有学到偏好。多创作几次,AI 会慢慢总结你的口味。
        </p>
      )}

      {facts !== null && !failed && (active.length > 0 || shadow.length > 0) && (
        <div className="flex flex-col gap-5">
          {active.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-2">
                <span className="size-1.5 rounded-full bg-[#C94E58]" />
                <h3 className="text-sm font-semibold">已生效</h3>
                <span className="text-xs text-muted-foreground">已在影响出图</span>
              </div>
              <ul className="flex flex-col gap-2">{active.map(renderCard)}</ul>
            </section>
          )}
          {shadow.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-2">
                <span className="size-1.5 rounded-full bg-muted-foreground/50" />
                <h3 className="text-sm font-semibold">观察中</h3>
                <span className="text-xs text-muted-foreground">证据积累中,暂不影响出图</span>
              </div>
              <ul className="flex flex-col gap-2">{shadow.map(renderCard)}</ul>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
