"use client";

/**
 * 个人中心的「AI 标识设置」一节 —— 兑现弹窗里那句「后续可在 个人中心 → AI 标识设置 中修改」。
 * 承诺了能改却找不到入口,是比不给开关更糟的一种不实陈述。
 *
 * 这里不需要额外的「再次同意」交互:动作本身即选择,条款就摊在旁边可展开重读。
 */
import { useEffect, useState } from "react";
import { ChevronDown, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { AiLabelTerms } from "./AiLabelTerms";
import { fetchAiLabelState, saveAiLabelPreference } from "./ai-label-client";

export function AiLabelSettingsPanel() {
  const [optOut, setOptOut] = useState<boolean | null>(null);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    let alive = true;
    (async () => {
      const result = await fetchAiLabelState();
      if (!alive) return;
      if (result.ok) setOptOut(result.state.optOut);
      else setFailed(true); // 从 loading 落定,露出重试入口而非空转
    })();
    return () => {
      alive = false;
    };
  }, [reloadNonce]);

  const change = async (next: boolean) => {
    if (saving) return;
    setSaving(true);
    const result = await saveAiLabelPreference(next);
    if (result.ok) {
      setOptOut(next);
      // 措辞只说「已记录你的设置」,不说「已生效」:图片/剪辑视频的水印能力还没上线,
      // 说生效就是在合规界面里撒谎(条款第一部分第 2、3 条已如实交代现状)
      toast.success(next ? "已记录:要求不添加显式水印" : "已记录:恢复默认添加 AI 生成标识");
    } else {
      // 不动本地开关:没落库就是没生效,界面不许先替服务端表态
      toast.error(result.reason);
    }
    setSaving(false);
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="flex items-center gap-2 mb-4">
        <ShieldCheck className="size-5 text-primary" />
        <h2 className="font-bold">AI 标识设置</h2>
      </div>

      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="text-sm font-medium">去除水印</div>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            开启表示你承诺无显式标识的内容仅用于非公开场景，公开传播时自行声明「AI 生成」。
            平台上线图片、视频水印能力后按此设置生效。
            <br />
            口播、数字人视频属于深度合成内容，依法强制带标识，不受此开关影响。
          </p>
        </div>
        {optOut === null && !failed ? (
          <Loader2 className="mt-1 size-4 shrink-0 animate-spin text-muted-foreground" />
        ) : failed ? (
          <button
            type="button"
            className="shrink-0 rounded-lg border border-border px-3 py-1.5 text-xs hover:bg-accent"
            onClick={() => {
              setFailed(false);
              setOptOut(null);
              setReloadNonce((n) => n + 1);
            }}
          >
            读取失败，重试
          </button>
        ) : (
          <Switch
            checked={optOut === true}
            disabled={saving}
            onCheckedChange={(next) => void change(next)}
            aria-label="去除水印"
            className="mt-1 shrink-0"
          />
        )}
      </div>

      <button
        type="button"
        className="mt-4 flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
        onClick={() => setTermsOpen((v) => !v)}
      >
        <ChevronDown className={`size-3.5 transition-transform ${termsOpen ? "rotate-180" : ""}`} />
        {termsOpen ? "收起标识须知" : "查看完整标识须知"}
      </button>
      {termsOpen && (
        <div className="mt-3 rounded-xl bg-accent/40 p-4">
          <AiLabelTerms />
        </div>
      )}
    </div>
  );
}
