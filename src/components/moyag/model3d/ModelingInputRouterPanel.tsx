"use client";
import { isEnterKey } from "@/lib/ime-composition";

/**
 * 左栏「智能识别」入口:同一处接收文字、图片和 3D 文件,先用纯函数判型,再由用户确认动作。
 *
 * 这里的价值不是"自动执行",而是把链条差异在提交前说清楚:图片出网格、文字出参数化实体、
 * 已有模型走格式转换。真正生成与扣费仍在各自既有面板和服务端完成。
 */
import { useEffect, useRef, useState, type FormEvent } from "react";
import { FileUp, Loader2, Sparkles, X } from "@/components/moyag/icons";
import { authFetch } from "@/store/auth";
import {
  MODELING_ROUTER_ACCEPT,
  fileRouteDecision,
  textRouteDecision,
} from "@/lib/model3d/input-route";
import {
  buildCadDrawingSeed,
  type DrawingAnalysis,
} from "@/lib/model3d/drawing-analysis";
import { prettyBytes } from "@/lib/model3d/upload-pick";
import { DrawingAnalysisCard } from "./DrawingAnalysisCard";
import { ModelingRouteCard } from "./ModelingRouteCard";

export type ModelingRouteRequest =
  | { kind: "text"; text: string }
  | { kind: "generate"; file: File }
  | { kind: "upload"; file: File };

interface ModelingInputRouterPanelProps {
  onRoute: (request: ModelingRouteRequest) => void;
}

type DrawingRecognitionState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready"; analysis: DrawingAnalysis; model?: string }
  | { status: "error"; error: string };

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string" && reader.result.startsWith("data:image/")) {
        resolve(reader.result);
      } else {
        reject(new Error("图片读取失败"));
      }
    };
    reader.onerror = () => reject(new Error("图片读取失败"));
    reader.readAsDataURL(file);
  });
}

export function ModelingInputRouterPanel({ onRoute }: ModelingInputRouterPanelProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const recognitionSeqRef = useRef(0);
  const recognitionAbortRef = useRef<AbortController | null>(null);
  const [text, setText] = useState("");
  const [selected, setSelected] = useState<{ file: File; previewUrl: string | null } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [recognition, setRecognition] = useState<DrawingRecognitionState>({ status: "idle" });

  const file = selected?.file ?? null;
  const previewUrl = selected?.previewUrl ?? null;
  const textDecision = text.trim() ? textRouteDecision() : null;
  const fileDecision = file ? fileRouteDecision(file) : null;
  const decision = fileDecision ?? textDecision;
  const cadAnalysis =
    recognition.status === "ready" && recognition.analysis.kind === "cad_drawing"
      ? recognition.analysis
      : null;

  const cancelRecognition = () => {
    recognitionSeqRef.current += 1;
    recognitionAbortRef.current?.abort();
    recognitionAbortRef.current = null;
  };

  const startRecognition = (next: File) => {
    cancelRecognition();
    if (next.size > 8 * 1024 * 1024) {
      setRecognition({ status: "error", error: "图片超过 8MB，无法识别 CAD 图纸" });
      return;
    }

    const seq = recognitionSeqRef.current;
    const controller = new AbortController();
    recognitionAbortRef.current = controller;
    setRecognition({ status: "loading" });
    void (async () => {
      try {
        const image = await readFileAsDataUrl(next);
        const response = await authFetch("/api/model3d/drawing/recognize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ image }),
          signal: controller.signal,
        });
        const contentType = response.headers.get("content-type") || "";
        const body = await response.text();
        const payload = (() => {
          try {
            return JSON.parse(body) as {
              analysis?: DrawingAnalysis;
              model?: string;
              error?: string;
            };
          } catch {
            return {};
          }
        })() as {
          analysis?: DrawingAnalysis;
          model?: string;
          error?: string;
        };
        if (!response.ok || !payload.analysis) {
          if (contentType.includes("text/html") || body.trimStart().startsWith("<!DOCTYPE")) {
            throw new Error("图纸识别服务尚未加载，请重启后端或完成部署");
          }
          throw new Error(payload.error || `图纸识别失败（HTTP ${response.status}）`);
        }
        if (recognitionSeqRef.current !== seq) return;
        setRecognition({
          status: "ready",
          analysis: payload.analysis,
          ...(payload.model ? { model: payload.model } : {}),
        });
      } catch (error) {
        if (controller.signal.aborted || recognitionSeqRef.current !== seq) return;
        setRecognition({
          status: "error",
          error: error instanceof Error ? error.message : "图纸识别失败",
        });
      } finally {
        if (recognitionAbortRef.current === controller) recognitionAbortRef.current = null;
      }
    })();
  };

  const pick = (next: File | null | undefined) => {
    if (!next) return;
    cancelRecognition();
    const nextDecision = fileRouteDecision(next);
    const preview = nextDecision.id === "image-to-mesh" ? URL.createObjectURL(next) : null;
    setSelected({
      file: next,
      previewUrl: preview,
    });
    setText("");
    if (nextDecision.id !== "image-to-mesh") {
      setRecognition({ status: "idle" });
      return;
    }
    startRecognition(next);
  };

  const clearFile = () => {
    cancelRecognition();
    setSelected(null);
    setRecognition({ status: "idle" });
    if (inputRef.current) inputRef.current.value = "";
  };

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    return () => {
      recognitionAbortRef.current?.abort();
      recognitionAbortRef.current = null;
    };
  }, []);

  const submitText = (event?: FormEvent) => {
    event?.preventDefault();
    const value = text.trim();
    if (!value || !textDecision) return;
    onRoute({ kind: "text", text: value });
    setText("");
  };

  const submitFileRoute = () => {
    if (!file || !fileDecision) return;
    if (fileDecision.id === "image-to-mesh") {
      if (cadAnalysis) {
        onRoute({ kind: "text", text: buildCadDrawingSeed(cadAnalysis) });
        return;
      }
      onRoute({ kind: "generate", file });
      return;
    }
    if (fileDecision.id === "mesh-convert" || fileDecision.id === "c4d-guide") {
      onRoute({ kind: "upload", file });
    }
  };

  return (
    <div data-modeling-input-router className="space-y-2">
      <form onSubmit={submitText} className="space-y-1.5">
        <textarea
          value={text}
          rows={3}
          disabled={Boolean(file)}
          onChange={(event) => {
            setText(event.target.value);
            cancelRecognition();
            setSelected(null);
            setRecognition({ status: "idle" });
          }}
          placeholder="描述零件、尺寸和结构，或直接拖入图片 / 3D 文件"
          className="w-full resize-none rounded-md border border-border bg-background px-2.5 py-2 text-[12px] leading-5 text-foreground outline-none placeholder:text-muted-foreground disabled:opacity-50"
        />
        {textDecision ? (
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-primary px-2.5 py-1.5 text-[12px] font-medium text-primary-foreground"
          >
            <Sparkles className="size-3.5" /> {textDecision.actionLabel}
          </button>
        ) : null}
      </form>

      <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        或上传文件
        <span className="h-px flex-1 bg-border" />
      </div>

      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(event) => {
          if (isEnterKey(event) || event.key === " ") inputRef.current?.click();
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          pick(event.dataTransfer.files?.[0]);
        }}
        className={`relative flex cursor-pointer flex-col items-center justify-center gap-1 overflow-hidden rounded-lg border border-dashed px-3 py-3 text-center transition-colors ${
          dragging ? "border-[#C94E58] bg-[#C94E58]/10" : "border-border hover:border-primary/60 hover:bg-accent/40"
        }`}
      >
        {previewUrl ? (
          <>
            <img
              src={previewUrl}
              alt="已选择的产品图"
              className="max-h-36 w-full bg-muted/30 object-contain"
            />
            <button
              type="button"
              title="移除图片"
              aria-label="移除图片"
              onClick={(event) => {
                event.stopPropagation();
                clearFile();
              }}
              className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-black/55 text-white hover:bg-black/75"
            >
              <X className="size-3.5" />
            </button>
          </>
        ) : (
          <>
            <FileUp className="size-4 text-muted-foreground" />
            <span className="text-[11px] font-medium">拖入或点击选择文件</span>
            <span className="text-[10px] leading-4 text-muted-foreground">
              JPG / PNG / WebP · GLB / GLTF / FBX / OBJ / STL / zip
            </span>
          </>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={MODELING_ROUTER_ACCEPT}
        className="hidden"
        onChange={(event) => pick(event.target.files?.[0])}
      />

      {file && !previewUrl ? (
        <div className="flex items-center gap-1.5 rounded-md border border-border bg-muted/30 px-2 py-1.5 text-[10px] text-muted-foreground">
          <span className="min-w-0 flex-1 truncate" title={file.name}>
            {file.name} · {prettyBytes(file.size)}
          </span>
          <button
            type="button"
            title="移除文件"
            aria-label="移除文件"
            onClick={clearFile}
            className="grid size-5 shrink-0 place-items-center rounded hover:bg-accent hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        </div>
      ) : null}

      {previewUrl && recognition.status === "loading" ? (
        <div
          data-drawing-analysis="loading"
          className="flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-2.5 py-2 text-[10px] text-muted-foreground"
        >
          <Loader2 className="size-3.5 shrink-0 animate-spin text-primary" />
          正在识别图纸、尺寸和结构特征…
        </div>
      ) : null}

      {cadAnalysis ? <DrawingAnalysisCard analysis={cadAnalysis} /> : null}

      {previewUrl && recognition.status === "error" ? (
        <div className="flex items-start gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-1.5 text-[10px] leading-4 text-muted-foreground">
          <span className="min-w-0 flex-1">{recognition.error}，已保留图生 3D 作为兜底。</span>
          <button
            type="button"
            onClick={() => file && startRecognition(file)}
            className="shrink-0 rounded border border-amber-500/30 bg-background/70 px-1.5 py-0.5 text-[9px] text-foreground hover:bg-accent"
          >
            重新识别
          </button>
        </div>
      ) : null}

      {!previewUrl && decision ? <ModelingRouteCard decision={decision} /> : null}
      {previewUrl && recognition.status !== "loading" && !cadAnalysis ? (
        <ModelingRouteCard decision={fileDecision ?? textDecision!} />
      ) : null}

      {file && fileDecision?.actionLabel && fileDecision.status !== "planned" && fileDecision.status !== "unsupported" ? (
        <>
          <button
            type="button"
            onClick={submitFileRoute}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-primary px-2.5 py-1.5 text-[12px] font-medium text-primary-foreground"
          >
            <Sparkles className="size-3.5" /> {cadAnalysis ? "确认识别并生成 CAD 方案" : fileDecision.actionLabel}
          </button>
          {cadAnalysis ? (
            <button
              type="button"
              onClick={() => onRoute({ kind: "generate", file })}
              className="inline-flex w-full items-center justify-center rounded-md border border-border px-2.5 py-1.5 text-[11px] font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              改走图生 3D（外观近似）
            </button>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
