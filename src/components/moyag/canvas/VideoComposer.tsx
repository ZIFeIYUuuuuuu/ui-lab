"use client";

import { useEffect, useRef, useState } from "react";
import { Film, Loader2, X } from "@/components/moyag/icons";
// 参考图上限单一事实源(路由截断同款)。⚠️必须从 video-caps 引而非 alimaas-provider:
// 后者动态图里有 fs(storage),client 引它 next build 直接红(审查#2实锤)
import { ALIMAAS_MAX_MEDIA as REF2VIDEO_MAX_IMAGES } from "@/lib/video-caps";

// AI 视频「撰写浮窗」— 对齐生产画布 ai-video 工具(旧库 GenComposer 视频态),
// 走 TS 既有 /api/video/generate 任务链(默认 Seedance 2.0,提交后轮询,超时由画布收编兜底)。
// 交互与 GeneratorComposer 同构:非模态、点浮窗外/Esc 关闭、不点「生成」零消耗。

export interface VideoGenerateParams {
  prompt: string;
  duration: number;
  ratio: string;
  outputWidth: number;
  outputHeight: number;
  /** 画布展示节点尺寸 */
  width: number;
  height: number;
  referenceImageUrl?: string;
  /** 多参考图(有序,顺序即语义:角色→物体→背景)。给了即走参考生视频,与单数字段互斥。 */
  referenceImageUrls?: string[];
  /** 显式模型(参考生视频档:vidu/ 前缀 → 阿里云 MaaS 通道);不传走默认 Seedance。 */
  videoModel?: string;
}

// 参考生视频两档(阿里云 MaaS 专属端点,2026-08-04 探针证实的 model id;
// 通道能力:多参考图最多 3 张、720P、固定 5s —— 见 model-registry 同名条目)
const REF2VIDEO_MODELS = [
  { id: "vidu/viduq3-ad_reference2video", label: "广告风" },
  { id: "vidu/viduq3-drama_reference2video", label: "短剧风" },
] as const;
const REF2VIDEO_DURATION = 5;

const VIDEO_RATIOS = [
  // width/height = 画布显示尺寸(非出片分辨率);放大到长边约 480 让视频节点在画布上看得清
  { id: "16:9", label: "16:9", outputWidth: 1280, outputHeight: 720, width: 480, height: 270 },
  { id: "9:16", label: "9:16", outputWidth: 720, outputHeight: 1280, width: 270, height: 480 },
];

const DURATIONS = [5, 10];

interface VideoComposerProps {
  onGenerate: (params: VideoGenerateParams) => void;
  onClose: () => void;
  busy?: boolean;
  /** 当前选中的画布图片(可选作首帧/参考图) */
  referenceImage?: { url: string; label: string } | null;
  /** 多选中的画布图片(按点选顺序;≥2 张时解锁参考生视频档) */
  referenceImages?: { url: string; label: string }[];
}

export function VideoComposer({ onGenerate, onClose, busy, referenceImage, referenceImages }: VideoComposerProps) {
  const [prompt, setPrompt] = useState("");
  const [ratioId, setRatioId] = useState(VIDEO_RATIOS[0].id);
  const [duration, setDuration] = useState(DURATIONS[0]);
  const [useReference, setUseReference] = useState(true);
  const [refStyle, setRefStyle] = useState<(typeof REF2VIDEO_MODELS)[number]["id"]>(REF2VIDEO_MODELS[0].id);
  const rootRef = useRef<HTMLDivElement>(null);
  const ratio = VIDEO_RATIOS.find((item) => item.id === ratioId) || VIDEO_RATIOS[0];
  // ≥2 张图多选 = 参考生视频档(单选时 selectedActionNode 才有值,两种模式天然互斥不并存)。
  // 超过 3 张只取前 3 并明示 —— 静默丢图会让用户以为第 4 张参与了生成。
  const multiRefPool = referenceImages ?? [];
  const multiRefActive = multiRefPool.length >= 2 && useReference;
  const multiRefUsed = multiRefPool.slice(0, REF2VIDEO_MAX_IMAGES);
  const effectiveDuration = multiRefActive ? REF2VIDEO_DURATION : duration;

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
      duration: effectiveDuration,
      ratio: ratio.id,
      outputWidth: ratio.outputWidth,
      outputHeight: ratio.outputHeight,
      width: ratio.width,
      height: ratio.height,
      // 两种参考模式互斥:多图走参考生视频(复数+模型),单图维持既有首帧 i2v,一次只发一种
      referenceImageUrl: !multiRefActive && useReference && referenceImage?.url ? referenceImage.url : undefined,
      referenceImageUrls: multiRefActive ? multiRefUsed.map((item) => item.url) : undefined,
      videoModel: multiRefActive ? refStyle : undefined,
    });
  };

  return (
    <div
      ref={rootRef}
      data-video-composer
      className="pointer-events-auto absolute bottom-28 left-1/2 z-50 w-[360px] max-w-[92vw] -translate-x-1/2 overflow-hidden rounded-lg border border-border bg-card text-foreground shadow-xl"
    >
      <div className="flex h-11 items-center justify-between border-b border-border px-3">
        <div className="flex min-w-0 items-center gap-2 text-[13px] font-semibold">
                    <span>AI 视频</span>
          <span className="text-[11px] font-normal tabular-nums text-muted-foreground">
            {ratio.outputWidth}x{ratio.outputHeight} · {effectiveDuration}s
          </span>
        </div>
        <button type="button" title="关闭" onClick={onClose} className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground">
          <X className="size-4" />
        </button>
      </div>

      <div className="space-y-3 p-3">
        <textarea
          autoFocus
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          rows={4}
          placeholder="描述要生成的视频(镜头/主体/氛围写得越细越稳)"
          className="w-full resize-none rounded-md border border-border bg-background px-3 py-2 text-[13px] outline-none focus:border-[#E87D70]"
        />

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            {VIDEO_RATIOS.map((item) => (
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
          <div className="flex items-center gap-1">
            {DURATIONS.map((item) => (
              <button
                key={item}
                type="button"
                disabled={multiRefActive}
                title={multiRefActive ? `参考生视频固定 ${REF2VIDEO_DURATION} 秒` : undefined}
                onClick={() => setDuration(item)}
                className={`h-8 rounded-md px-2.5 text-[12px] transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                  effectiveDuration === item ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                {item}s
              </button>
            ))}
          </div>
        </div>

        {referenceImage?.url && (
          <label className="flex cursor-pointer items-center gap-2 rounded-md border border-border bg-background px-2 py-1.5 text-[12px]">
            <input
              type="checkbox"
              checked={useReference}
              onChange={(event) => setUseReference(event.target.checked)}
              className="size-3.5 accent-primary"
            />
            <img src={referenceImage.url} alt="" className="size-6 shrink-0 rounded object-cover" />
            <span className="min-w-0 flex-1 truncate text-muted-foreground">以选中图为参考(首帧) · {referenceImage.label}</span>
          </label>
        )}

        {multiRefPool.length >= 2 && (
          <div className="space-y-2 rounded-md border border-border bg-background px-2 py-1.5">
            <label className="flex cursor-pointer items-center gap-2 text-[12px]">
              <input
                type="checkbox"
                checked={useReference}
                onChange={(event) => setUseReference(event.target.checked)}
              className="size-3.5 accent-primary"
              />
              <span className="min-w-0 flex-1 truncate text-muted-foreground">
                参考生视频:按选中顺序用 {multiRefUsed.length} 张图(角色→物体→背景)
              </span>
            </label>
            {multiRefActive && (
              <>
                <div className="flex items-center gap-1.5">
                  {multiRefUsed.map((item, index) => (
                    <div key={`${item.url}-${index}`} className="relative" title={item.label}>
                      <img src={item.url} alt="" className="size-9 rounded object-cover" />
                      <span className="absolute -left-1 -top-1 grid size-4 place-items-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
                        {index + 1}
                      </span>
                    </div>
                  ))}
                  {multiRefPool.length > REF2VIDEO_MAX_IMAGES && (
                    <span className="text-[10px] text-muted-foreground">已取前 {REF2VIDEO_MAX_IMAGES} 张,多余 {multiRefPool.length - REF2VIDEO_MAX_IMAGES} 张不参与</span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  {REF2VIDEO_MODELS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setRefStyle(item.id)}
                      className={`h-7 rounded-md px-2.5 text-[12px] transition-colors ${
                        refStyle === item.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                  <span className="ml-auto text-[10px] text-muted-foreground">720P · 固定 {REF2VIDEO_DURATION}s</span>
                </div>
              </>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={submit}
          disabled={!prompt.trim() || busy}
          className="flex h-9 w-full items-center justify-center gap-2 rounded-md bg-primary px-3 text-[13px] font-medium text-primary-foreground transition-opacity disabled:opacity-50"
        >
          {busy ? <Loader2 className="size-4 animate-spin" /> : <Film className="size-4" />}
          生成视频
        </button>
        <p className="text-center text-[10px] text-muted-foreground">约 1-3 分钟出片 · 生成中可继续用画布,超时后刷新画布即可查看</p>
      </div>
    </div>
  );
}
