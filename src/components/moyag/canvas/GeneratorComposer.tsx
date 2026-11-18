"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { authFetch } from "@/store/auth";
import { Image as ImageIcon, Loader2, Sparkles, X, Zap } from "@/components/moyag/icons";
import type { ImageProviderKind } from "@/lib/image-provider";
import { ensureUploadedProjectAsset } from "@/lib/client/project-upload-asset";

export interface GenerateParams {
  prompt: string;
  provider: ImageProviderKind;
  referenceImageUrl?: string;
  width: number;
  height: number;
  outputWidth: number;
  outputHeight: number;
  ratio: string;
  /** i2i 并投竞速路数(付费加速)。缺省/1 = 不加速。只在带参考图时有意义。 */
  hedgeLanes?: number;
}

/** 并投路数:同时打两个通道取先返回者。再多路收益递减(min 已被最快通道锁死),成本却线性涨。 */
const ACCELERATE_LANES = 2;
/**
 * 开关上标的预估价,对齐 credits.ts 的 CREDIT_COST.accelerateLane 默认值(每多一路 10 积分)。
 * ⚠️env CREDIT_COST_ACCELERATE_LANE 调价后此处需同步;实收以出图后回执的 credits.charged 为准。
 */
const ACCELERATE_CREDITS = 10;

interface GeneratorComposerProps {
  onGenerate: (params: GenerateParams) => void;
  onClose: () => void;
  projectId?: string;
  onUploaded?: () => void;
  busy?: boolean;
}

const RATIOS = [
  { id: "1:1", label: "1:1", width: 320, height: 320, outputWidth: 1024, outputHeight: 1024 },
  { id: "3:4", label: "3:4", width: 300, height: 400, outputWidth: 768, outputHeight: 1024 },
  { id: "16:9", label: "16:9", width: 384, height: 216, outputWidth: 1280, outputHeight: 720 },
];

export function GeneratorComposer({ onGenerate, onClose, busy, projectId, onUploaded }: GeneratorComposerProps) {
  const [prompt, setPrompt] = useState("");
  const [ratioId, setRatioId] = useState(RATIOS[0].id);
  const [refUrl, setRefUrl] = useState<string | undefined>(undefined);
  const [refBusy, setRefBusy] = useState(false);
  // 默认关:加速要花钱,不能替用户默认勾上
  const [accelerate, setAccelerate] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const ratio = RATIOS.find((item) => item.id === ratioId) || RATIOS[0];

  const [refError, setRefError] = useState(false);
  const onRefFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (e.target) e.target.value = "";
    if (!file) return;
    setRefBusy(true);
    setRefError(false);
    try {
      const fd = new FormData();
      fd.append("file", file);
      if (projectId) fd.append("projectId", projectId);
      // ⚠️必须 authFetch:带 projectId 时服务端要求登录,裸 fetch 缺 Authorization 头必 401
      const res = await authFetch("/api/upload", { method: "POST", body: fd });
      const data = (await res.json().catch(() => ({}))) as { url?: string };
      if (data?.url) {
        if (projectId) {
          await ensureUploadedProjectAsset({
            projectId,
            title: file.name,
            url: data.url,
          });
        }
        setRefUrl(data.url);
        onUploaded?.();
      } else {
        setRefError(true);
      }
    } catch {
      setRefError(true);
    } finally {
      setRefBusy(false);
    }
  };

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) onClose();
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKey);
    };
  }, [onClose]);

  const submit = () => {
    const text = prompt.trim();
    if (!text || busy) return;
    onGenerate({
      prompt: text,
      provider: "dataeyes", // 统一走 DataEyes gpt-image-2;失败/超时由后端回退 pollinations
      referenceImageUrl: refUrl,
      ratio: ratio.id,
      width: ratio.width,
      height: ratio.height,
      outputWidth: ratio.outputWidth,
      outputHeight: ratio.outputHeight,
      // 加速只在带参考图(走 i2i)时成立;纯文生图没有候选链可并投,传了服务端也会按 1 路收
      hedgeLanes: refUrl && accelerate ? ACCELERATE_LANES : undefined,
    });
  };

  return (
    <div
      ref={rootRef}
      data-gen-composer
      className="pointer-events-auto absolute bottom-28 left-1/2 z-50 w-[360px] max-w-[92vw] -translate-x-1/2 overflow-hidden rounded-lg border border-border bg-card text-foreground shadow-xl"
    >
      <div className="flex h-11 items-center justify-between border-b border-border px-3">
        <div className="flex min-w-0 items-center gap-2 text-[13px] font-semibold">
                    <span>AI 图片</span>
          <span className="text-[11px] font-normal tabular-nums text-muted-foreground">{ratio.outputWidth}x{ratio.outputHeight}</span>
        </div>
        <button type="button" title="关闭" onClick={onClose} className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground">
          <X className="size-4" />
        </button>
      </div>

      <div className="space-y-3 p-3">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-border py-2.5 text-[12px] text-muted-foreground transition-colors hover:border-[#E87D70] hover:text-[#E87D70]"
        >
          {refBusy ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : refUrl ? (
            <>
              <img src={refUrl} alt="" className="size-5 rounded object-cover" />
              <span className="truncate">参考图已添加 · 点击更换</span>
            </>
          ) : refError ? (
            <span className="text-destructive">上传失败 · 点击重试</span>
          ) : (
            "＋ 添加参考图(可选)"
          )}
        </button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onRefFile} />

        <textarea
          autoFocus
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          rows={4}
          placeholder="描述要生成的图片"
          className="w-full resize-none rounded-md border border-border bg-background px-3 py-2 text-[13px] outline-none focus:border-[#E87D70]"
        />

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            {RATIOS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setRatioId(item.id)}
                className={`h-8 rounded-md px-2.5 text-[12px] transition-colors ${
                  ratioId === item.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* 加速只对图生图有效,所以跟着参考图出现/消失——没参考图时给开关只会让人白花钱 */}
        {refUrl && (
          <button
            type="button"
            onClick={() => setAccelerate((prev) => !prev)}
            aria-pressed={accelerate}
            className={`flex w-full items-start gap-2 rounded-md border px-2.5 py-2 text-left transition-colors ${
              accelerate ? "border-[#C94E58] bg-[#C94E58]/10" : "border-border hover:border-[#E87D70]/50"
            }`}
          >
            <Zap className={`mt-0.5 size-3.5 shrink-0 ${accelerate ? "text-[#E87D70]" : "text-muted-foreground"}`} />
            <span className="min-w-0 flex-1">
              <span className="flex items-center justify-between gap-2 text-[12px] font-medium">
                并投加速
                <span className="text-[11px] font-normal text-muted-foreground">+{ACCELERATE_CREDITS} 积分</span>
              </span>
              {/* 只说机制、不承诺倍数:并投削的是「卡住」那一截,顺畅时本来就没得省 */}
              <span className="mt-0.5 block text-[11px] leading-snug text-muted-foreground">
                同时发给 {ACCELERATE_LANES} 个通道,用先出图的那个。一边卡住时省下整段等待,两边都顺时没差别。
              </span>
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={submit}
          disabled={!prompt.trim() || busy}
          className="flex h-9 w-full items-center justify-center gap-2 rounded-md bg-primary px-3 text-[13px] font-medium text-primary-foreground transition-opacity disabled:opacity-50"
        >
          {busy ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
          生成
        </button>
      </div>
    </div>
  );
}
