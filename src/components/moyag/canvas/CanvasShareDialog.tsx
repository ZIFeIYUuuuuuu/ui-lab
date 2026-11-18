"use client";

/**
 * 画布分享弹窗(Phase 4):选同租户同事 + 是否允许存副本 → POST /api/canvas/share-grants。
 * 快照在服务端于分享瞬间冻结;重复分享同一同事=刷新其快照。样式对齐 Dock 弹层(跟随日夜主题)。
 */
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Loader2, Share2, X } from "@/components/moyag/icons";
import { authFetch } from "@/store/auth";

interface MemberItem {
  id: string;
  name: string | null;
  email: string;
}

export function CanvasShareDialog({
  canvasId,
  canvasName,
  onClose,
}: {
  canvasId: string;
  canvasName: string;
  onClose: () => void;
}) {
  const [members, setMembers] = useState<MemberItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [allowCopy, setAllowCopy] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  const [reloadNonce, setReloadNonce] = useState(0);
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await authFetch("/api/tenant/members");
        const data = (await res.json().catch(() => ({}))) as { members?: MemberItem[]; error?: string };
        if (!res.ok) throw new Error(data.error || "加载同事列表失败");
        if (alive) setMembers(data.members || []);
      } catch (err) {
        if (alive) {
          setError(err instanceof Error ? err.message : "加载同事列表失败");
          setMembers([]); // 从 loading 态落定,露出重试入口而非空转
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [reloadNonce]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const toggle = (id: string) => {
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const submit = async () => {
    if (!picked.size || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await authFetch("/api/canvas/share-grants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ canvasId, granteeIds: [...picked], allowCopy }),
      });
      const data = (await res.json().catch(() => ({}))) as { granted?: number; refreshed?: number; error?: string };
      if (!res.ok) throw new Error(data.error || "分享失败");
      const total = (data.granted || 0) + (data.refreshed || 0);
      setDone(`已分享给 ${total} 位同事${data.refreshed ? "(其中部分为刷新快照)" : ""}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "分享失败");
    } finally {
      setSubmitting(false);
    }
  };

  if (typeof document === "undefined") return null;
  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/40" onClick={onClose}>
      <div
        className="w-[380px] max-w-[92vw] rounded-xl border border-border bg-card p-4 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Share2 className="size-4" /> 分享「{canvasName}」给同事
          </div>
          <button type="button" aria-label="关闭" className="rounded-md p-1 hover:bg-accent" onClick={onClose}>
            <X className="size-4 text-muted-foreground" />
          </button>
        </div>

        {done ? (
          <div className="space-y-3">
            <p className="text-sm text-foreground">✅ {done}</p>
            <p className="text-xs text-muted-foreground">
              同事将在「资料库 → 共享给我」看到这份快照;你随时可在此重新分享以刷新内容。
            </p>
            <button
              type="button"
              className="w-full rounded-lg bg-foreground py-2 text-sm font-medium text-background"
              onClick={onClose}
            >
              完成
            </button>
          </div>
        ) : (
          <>
            <div className="max-h-56 space-y-1 overflow-y-auto">
              {members === null && !error && (
                <p className="flex items-center gap-2 py-4 text-sm text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" /> 加载同事列表…
                </p>
              )}
              {members !== null && members.length === 0 && error && (
                <button
                  type="button"
                  className="w-full rounded-lg border border-border py-2 text-sm text-foreground hover:bg-accent"
                  onClick={() => {
                    setError(null);
                    setMembers(null); // 回到 loading 态,事件处理器里置位不违反 set-state-in-effect
                    setReloadNonce((n) => n + 1);
                  }}
                >
                  加载失败,点此重试
                </button>
              )}
              {members !== null && members.length === 0 && !error && (
                <p className="py-4 text-sm text-muted-foreground">企业内暂无其他成员可分享。</p>
              )}
              {(members || []).map((member) => (
                <button
                  key={member.id}
                  type="button"
                  className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-sm hover:bg-accent"
                  onClick={() => toggle(member.id)}
                >
                  <span className="min-w-0">
                    <span className="block truncate text-foreground">{member.name || member.email}</span>
                    {member.name && <span className="block truncate text-xs text-muted-foreground">{member.email}</span>}
                  </span>
                  <span
                    className={`ml-2 flex size-4 shrink-0 items-center justify-center rounded border ${
                      picked.has(member.id) ? "border-foreground bg-foreground text-background" : "border-border"
                    }`}
                  >
                    {picked.has(member.id) && <Check className="size-3" />}
                  </span>
                </button>
              ))}
            </div>

            <label className="mt-3 flex items-center gap-2 text-sm text-foreground">
              <input type="checkbox" checked={allowCopy} onChange={(event) => setAllowCopy(event.target.checked)} />
              允许对方保存为自己的副本
            </label>
            <p className="mt-1 text-xs text-muted-foreground">
              快照分享可随时撤销;副本一旦被对方保存即归对方所有、不可撤回。
            </p>
            {error && <p className="mt-2 text-sm text-destructive">{error}</p>}

            <button
              type="button"
              disabled={!picked.size || submitting}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-foreground py-2 text-sm font-medium text-background disabled:opacity-50"
              onClick={submit}
            >
              {submitting && <Loader2 className="size-4 animate-spin" />}
              分享给 {picked.size || 0} 位同事
            </button>
          </>
        )}
      </div>
    </div>,
    document.body
  );
}
