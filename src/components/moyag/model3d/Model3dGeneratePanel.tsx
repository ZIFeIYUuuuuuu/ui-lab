"use client";

/**
 * 「图生 3D」面板:选一张产品图 → 选档位 → 提交生成。
 *
 * 原先这个入口住在画布对话面板里(参考图靠「加到对话框」);独立成「3D入口」后没有画布语境,
 * 图直接在这里选,读成 data URL 交给 /api/model3d/generate(服务端本就收 data URL 并转存为私产)。
 * 8MB 客户端自帽与服务端 MAX_IMAGE_DATA_URL_CHARS 对齐——超了迟早被 400,不如当场说清。
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, Sparkles, X } from "@/components/moyag/icons";
import { MODEL3D_TIERS, type Model3dGenerate } from "@/lib/model3d/task-flow";

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

/** 只收 Tripo 吃得动的常见位图。svg/heic 等服务端也许收,但供应商大概率拒——
 * 与其让用户白等 1-2 分钟换一句"生成失败"(积分虽退但时间不退),不如当场说清。 */
const ACCEPT_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
const ACCEPT_ATTR = "image/jpeg,image/png,image/webp";

interface Model3dGeneratePanelProps {
  onGenerate: Model3dGenerate;
  /** 上一个生成还在飞时禁用提交(与旧画布通道同款「一次一个」节流)。 */
  busy?: boolean;
  /** 智能识别入口移交来的图片;面板只负责预填,不替用户提交。 */
  seedFile?: File | null;
  /** seed 的身份。同一个 File 再次移交也要能触发。 */
  seedKey?: number;
  onSeedConsumed?: (key: number) => void;
}

export function Model3dGeneratePanel({
  onGenerate,
  busy,
  seedFile,
  seedKey,
  onSeedConsumed,
}: Model3dGeneratePanelProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [image, setImage] = useState<{ previewUrl: string; file: File } | null>(null);
  const [tier, setTier] = useState<string>(MODEL3D_TIERS[0].id);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  const pick = useCallback((file: File | null | undefined) => {
    if (!file) return;
    setError("");
    setNote("");
    if (!ACCEPT_MIME.has(file.type)) {
      setError("请用 JPG / PNG / WebP 图片(iPhone 的 HEIC 请先转存为 JPG)");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError("产品图超过 8MB,请压缩后重试");
      return;
    }
    // 用 createObjectURL 替代 FileReader(data URL 太大时渲染卡顿)
    try {
      const url = URL.createObjectURL(file);
      setImage({ previewUrl: url, file });
    } catch {
      setError("图片读取失败,请重试");
    }
  }, []);

  // 组件卸载时释放 object URL,避免内存泄漏
  useEffect(() => {
    return () => {
      if (image?.previewUrl?.startsWith("blob:")) URL.revokeObjectURL(image.previewUrl);
    };
  }, [image?.previewUrl]);

  // seed 来自左栏统一识别。pick 与 onSeedConsumed 都由调用方保持稳定,effect 不会被重渲染惊动。
  useEffect(() => {
    if (!seedFile) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- seed 是左栏一次性事件,读文件必须挂载后发生
    pick(seedFile);
    if (seedKey !== undefined) onSeedConsumed?.(seedKey);
  }, [seedFile, seedKey, pick, onSeedConsumed]);

  const submit = async () => {
    if (!image || submitting || busy) return;
    setSubmitting(true);
    setError("");
    setNote("");
    try {
      // Object URLs are only usable inside this browser. Encode the retained
      // file at submission time for the API's existing data-image contract.
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string" && reader.result.startsWith("data:image/")) {
            resolve(reader.result);
          } else {
            reject(new Error("图片读取失败，请重新选择图片"));
          }
        };
        reader.onerror = () => reject(new Error("图片读取失败，请重新选择图片"));
        reader.onabort = () => reject(new Error("图片读取已取消，请重试"));
        reader.readAsDataURL(image.file);
      });
      const outcome = await onGenerate({ image: dataUrl, model: tier });
      if (outcome.ok) {
        setNote("任务已提交,约 1-2 分钟出模,完成后自动出现在模型列表");
        if (inputRef.current) inputRef.current.value = "";
      } else {
        setError(outcome.error || "3D 任务提交失败");
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "3D 任务提交失败，请重试");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-1.5">
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          pick(e.dataTransfer.files?.[0]);
        }}
        className="relative overflow-hidden rounded-lg border border-dashed border-border transition-colors hover:border-primary/60 hover:bg-accent/40"
      >
        {image ? (
          <>
            <img src={image.previewUrl} alt="" className="max-h-36 w-full object-contain bg-muted/30" />
            <button
              type="button"
              title="移除图片"
              aria-label="移除图片"
              onClick={(e) => {
                e.stopPropagation();
                setImage(null);
                if (inputRef.current) inputRef.current.value = "";
              }}
              className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-black/55 text-white hover:bg-black/75"
            >
              <X className="size-3.5" />
            </button>
          </>
        ) : (
          <div className="flex cursor-pointer flex-col items-center justify-center gap-1 px-3 py-4 text-center">
            <ImagePlus className="size-4 text-muted-foreground" />
            <span className="text-[11px] font-medium">拖入或点击上传产品图</span>
            <span className="text-[10px] text-muted-foreground">主体清晰、背景干净效果最好 · ≤8MB</span>
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_ATTR}
        className="hidden"
        onChange={(e) => pick(e.target.files?.[0])}
      />

      <div className="flex items-center gap-1.5 text-[11px]">
        <span className="text-muted-foreground">档位</span>
        {MODEL3D_TIERS.map((t) => (
          <button
            key={t.id}
            type="button"
            title={t.hint}
            onClick={() => setTier(t.id)}
            className={`rounded-md px-2 py-1 transition-colors ${tier === t.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => void submit()}
        disabled={!image || submitting || busy}
        className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-primary px-2.5 py-1.5 text-[12px] font-medium text-primary-foreground disabled:opacity-50"
      >
        {submitting ? <Loader2 className="size-3.5 animate-spin" /> : <Sparkles className="size-3.5" />}
        {busy ? "上一个模型生成中…" : "生成 3D 模型"}
      </button>

      {error ? <p className="text-[10px] text-destructive">{error}</p> : null}
      {!error && note ? <p className="text-[10px] text-muted-foreground">{note}</p> : null}
    </div>
  );
}
