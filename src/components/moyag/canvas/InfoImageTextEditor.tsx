"use client";

/**
 * 信息图「改字」面板。薄壳:摊字段/收补丁的逻辑全在 `@/lib/ecommerce/compose-edit`(有单测),
 * 这里只管渲染和发请求。
 *
 * ⭐ 这个面板存在的全部意义:**改字不重新生成**。走 `/api/assets/[id]/recompose`,
 * 那条路只做「读存档底图 + 合并文案 + 重跑确定性合成」,不调模型也不扣积分。
 * 所以文案上敢直说「不扣积分」——这是代码保证的,不是宣传。
 */
import { useMemo, useState } from "react";
import { Loader2 } from "@/components/moyag/icons";
import { cn } from "@/lib/utils";
import { authFetch } from "@/store/auth";
import { toEditableFields, applyFieldEdits } from "@/lib/ecommerce/compose-edit";
import type { ComposeData } from "@/lib/ecommerce/compose/svg-templates";

interface Props {
  assetId: string;
  data: ComposeData;
  onDone?: (imageUrl: string) => void;
  onClose?: () => void;
}

export function InfoImageTextEditor({ assetId, data, onDone, onClose }: Props) {
  const fields = useMemo(() => toEditableFields(data), [data]);
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dirty = Object.keys(edits).length > 0;
  const pending = fields.filter((f) => f.needsInput).length;

  async function submit() {
    const patch = applyFieldEdits(data, edits);
    // 没改就别发:一次无谓的重渲染也要读盘+合成,不是免费的
    if (!Object.keys(patch).length) return;
    setBusy(true);
    setError(null);
    try {
      const res = await authFetch(`/api/assets/${assetId}/recompose`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        // 409 = 早期行没存底图。这句必须说清"要重新生成",否则用户会反复点
        setError(body?.error || (res.status === 409 ? "这张图没有留存底图,改字需要重新生成整张" : "重渲染失败"));
        return;
      }
      setEdits({});
      onDone?.(body.imageUrl);
    } catch {
      setError("网络异常,没能提交");
    } finally {
      setBusy(false);
    }
  }

  if (!fields.length) {
    return <div className="p-4 text-sm text-muted-foreground">这张图上没有可改的文字。</div>;
  }

  return (
    <div data-info-text-editor className="flex w-[360px] flex-col gap-3 p-4">
      <div className="flex items-baseline justify-between">
        <div className="text-sm font-semibold text-foreground">改图上的文字</div>
        <div className="text-xs text-muted-foreground">不重新生成 · 不扣积分</div>
      </div>

      {pending > 0 && (
        <div className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-800">
          有 {pending} 项是我们按品类常识预填的,标了「待核对」,请按实物改。
        </div>
      )}

      <div className="flex max-h-[46vh] flex-col gap-3 overflow-y-auto pr-1">
        {fields.map((f) => {
          const value = edits[f.path] ?? f.value;
          const Tag = f.multiline ? "textarea" : "input";
          return (
            <label key={f.path} className="flex flex-col gap-1">
              <span className="flex items-center gap-2 text-xs text-muted-foreground">
                {f.label}
                {f.needsInput && (
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">待核对</span>
                )}
              </span>
              <Tag
                data-field-path={f.path}
                className={cn(
                  "rounded-md border border-border bg-background px-2 py-1.5 text-sm text-foreground",
                  "focus:outline-none focus:ring-1 focus:ring-ring",
                  f.multiline && "min-h-[56px] resize-y",
                )}
                value={value}
                disabled={busy}
                onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
                  setEdits((prev) => ({ ...prev, [f.path]: e.target.value }))
                }
              />
            </label>
          );
        })}
      </div>

      {error && <div className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</div>}

      <div className="flex justify-end gap-2">
        <button
          type="button"
          className="rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground"
          onClick={onClose}
          disabled={busy}
        >
          关闭
        </button>
        <button
          type="button"
          data-recompose-submit
          className={cn(
            "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-semibold",
            dirty && !busy ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
          )}
          onClick={submit}
          disabled={!dirty || busy}
        >
          {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          {busy ? "重排中" : "重排文字"}
        </button>
      </div>
    </div>
  );
}
