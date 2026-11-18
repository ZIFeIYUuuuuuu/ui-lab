"use client";

/**
 * 「上传模型」:把用户自己的 3D 文件带进「3D入口」。
 *
 * 两条路是刻意分开的:
 * - 交换格式(GLB/GLTF/FBX/OBJ/STL/zip)→ 直接上传,服务端转换后进入模型列表;
 * - `.c4d` → **面板就地切进导出引导**。C4D 是 Maxon 闭源格式,我们读不了;但"读不了"
 *   不等于"把用户拒之门外"——装了 C4D 的人 30 秒就能导出交换格式(而且那条路保真度**最高**,
 *   因为导出走 C4D 完整内核,程序化内容全算成真几何);没装的人则留档,由服务端记成 parked。
 *   每一条 parked 都是"要不要投直读"的真实需求证据。
 *
 * ⭐ 引导**故意不做成模态弹窗**。这段交互的唯一任务是把「我拖了个 .c4d」变成「我拖了个 .glb」,
 *   而用户执行它的时候人在 C4D 里 —— 弹窗在用户点完按钮的那一刻就消失,恰好是最需要它的时刻。
 *   所以引导就地常驻在上传区上方,拖拽目标始终在它下面:导出完回来,说明和投放点在同一屏。
 *   顺带消掉了模态那套渲染坑(--card 令牌本身半透明,不叠 backdrop-blur 就会透出底下面板)。
 *
 * ⚠️ 选文件的判定逻辑在 `@/lib/model3d/upload-pick`(纯函数,有单测);本文件只负责渲染。
 *   客户端这份校验只为**即时反馈**,真正说了算的是服务端(它还会做 magic bytes 一致性嗅探,
 *   防把 zip 改名成 .glb 递给解析器)。
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { Box, ChevronDown, FileUp, Loader2, X } from "@/components/moyag/icons";
import type { Model3dImport } from "@/lib/model3d/task-flow";
import { ACCEPT_EXTS, pickOutcome, prettyBytes } from "@/lib/model3d/upload-pick";

const ACCEPT_ATTR = ACCEPT_EXTS.map((e) => `.${e}`).join(",");

interface Model3dUploadPanelProps {
  onUpload: Model3dImport;
  /** 智能识别入口移交来的文件;交换格式直接转换,C4D 仍先进入导出引导。 */
  seedFile?: File | null;
  /** seed 的身份。同一个 File 再次移交也要能触发。 */
  seedKey?: number;
  onSeedConsumed?: (key: number) => void;
}

export function Model3dUploadPanel({
  onUpload,
  seedFile,
  seedKey,
  onSeedConsumed,
}: Model3dUploadPanelProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const uploadEpoch = useRef(0);
  useEffect(() => () => { uploadEpoch.current += 1; }, []);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [phase, setPhase] = useState<string>("");
  const [error, setError] = useState<string>("");
  /** 选中的 .c4d 停在这儿驱动引导;它在这里待着的全程都没上传。 */
  const [c4dFile, setC4dFile] = useState<File | null>(null);

  const doUpload = useCallback(async (file: File) => {
    const epoch = ++uploadEpoch.current;
    setError("");
    setBusy(true);
    setPhase("上传中…");
    try {
      const res = await onUpload({
        file,
        onProgress: (p) => {
          if (uploadEpoch.current === epoch) setPhase(p === "uploading" ? "上传中…" : p === "queued" ? "排队中…" : "转换中…");
        },
        onSettled: (result) => {
          if (uploadEpoch.current !== epoch) return;
          setPhase(result.status === "succeeded" ? "转换完成，模型已加入列表"
            : result.status === "parked" ? "已存档到私有资产 · 未生成模型"
            : result.status === "pending" ? "仍在后台处理，请刷新模型列表查看结果" : "");
          setError(result.status === "failed" ? result.error || "模型转换失败，请检查文件后重试" : "");
        },
      });
      if (uploadEpoch.current !== epoch) return;
      if (!res.ok) { setPhase(""); setError(res.error || "上传失败"); }
      // parked 不是成功:话术必须点明"没有模型",否则用户会在列表里等一个永远不来的模型
      else if (res.status === "parked") setPhase("已存档到私有资产 · 未生成模型");
      else setPhase("转换中…(完成后自动出现在模型列表)");
    } catch (e) {
      if (uploadEpoch.current === epoch) { setPhase(""); setError(e instanceof Error ? e.message : "上传失败"); }
    } finally {
      if (uploadEpoch.current === epoch) {
        setBusy(false);
        if (inputRef.current) inputRef.current.value = "";
      }
    }
  }, [onUpload]);

  const pick = useCallback((file: File | null | undefined) => {
    if (!file) return;
    const outcome = pickOutcome(file);

    if (outcome.kind === "rejected") {
      uploadEpoch.current += 1;
      setPhase("");
      // 引导留着:用户多半是在照引导操作时挑错了文件,这时候把说明抽走最没道理
      setError(outcome.message);
      return;
    }

    setError("");

    if (outcome.kind === "guide") {
      uploadEpoch.current += 1;
      setC4dFile(file);
      setPhase("");
      return;
    }

    // 交换格式到手 = 引导的任务完成了,收起来
    setC4dFile(null);
    void doUpload(file);
  }, [doUpload]);

  // 统一识别已经让用户确认过链路,这里接过后沿用原 pick:交换格式即提交,C4D 仍只开引导。
  useEffect(() => {
    if (!seedFile || busy) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- seed 是左栏一次性事件,提交入口也只能在挂载后接
    pick(seedFile);
    if (seedKey !== undefined) onSeedConsumed?.(seedKey);
  }, [seedFile, seedKey, busy, pick, onSeedConsumed]);

  const parkC4d = () => {
    const f = c4dFile;
    setC4dFile(null);
    if (f) void doUpload(f);
  };

  return (
    <div className="space-y-1.5">
      {c4dFile ? (
        <C4dExportGuide file={c4dFile} onDismiss={() => setC4dFile(null)} onPark={parkC4d} />
      ) : null}

      <div
        role="button"
        tabIndex={0}
        onClick={() => !busy && inputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !busy) inputRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!busy) pick(e.dataTransfer.files?.[0]);
        }}
        className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed px-3 py-4 text-center transition-colors ${
          dragging ? "border-[#C94E58] bg-[#C94E58]/10" : "border-border hover:border-[#E87D70]/60 hover:bg-accent/40"
        } ${busy ? "pointer-events-none opacity-60" : ""} ${c4dFile && !busy ? "border-[#C94E58]/60 bg-[#C94E58]/10" : ""}`}
      >
        {busy ? (
          <Loader2 className="size-4 animate-spin text-[#E87D70]" />
        ) : (
          <FileUp className="size-4 text-muted-foreground" />
        )}
        <span className="text-[11px] font-medium">
          {busy ? phase || "处理中…" : c4dFile ? "导出好了？拖到这里" : "拖入或点击上传 3D 文件"}
        </span>
        <span className="text-[10px] text-muted-foreground">
          GLB / GLTF / FBX / OBJ / STL / zip 工程包 · 单个 ≤200MB
        </span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_ATTR}
        className="hidden"
        onChange={(e) => pick(e.target.files?.[0])}
      />

      {error ? <p className="text-[10px] text-destructive">{error}</p> : null}
      {!error && !busy && phase ? <p className="text-[10px] text-muted-foreground">{phase}</p> : null}

      {/* 预期管理:渲染器专属材质无法跨格式传递,是物理事实不是实现缺陷,提前说清楚免得来回返工。
          引导展开时收起——那上面已经把贴图怎么带说透了,重复只会把这段挤成噪音。 */}
      {!c4dFile ? (
        <p className="text-[10px] leading-relaxed text-muted-foreground">
          OC / Redshift 等渲染器的材质会以标准材质近似;贴图请随工程打包上传。
        </p>
      ) : null}
    </div>
  );
}

/**
 * .c4d 导出引导(就地常驻,非模态)。
 *
 * 信息层级是按"用户此刻要做什么"排的,不是按"这件事怎么解释"排的:
 * 标题=下一步动作,不是格式科普;一条主指令视觉上压倒一切;其余三种情况折进「其他情况」;
 * 「仅存档」降成安静的文字链 —— 它是没装 C4D 时的退路,不是与导出平起平坐的选项。
 */
function C4dExportGuide({
  file,
  onDismiss,
  onPark,
}: {
  file: File;
  onDismiss: () => void;
  onPark: () => void;
}) {
  const [moreOpen, setMoreOpen] = useState(false);

  return (
    // 圆角:本项目 --radius=14px → rounded-lg=14、rounded-md=12,外 14 内 12 层级不会倒挂
    // (全站坑:rounded-2xl 是 Tailwind 默认 16px,反而比 rounded-xl 的 18px 小,这里一律不用)
    <section
      aria-label="C4D 导出引导"
      className="space-y-2 rounded-lg border border-[#C94E58]/40 bg-[#C94E58]/10 p-2.5"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[12px] font-semibold">
          先从 C4D 导出一份 GLB
        </div>
        <button
          type="button"
          onClick={onDismiss}
          title="收起"
          aria-label="收起导出引导"
          className="-mr-0.5 -mt-0.5 grid size-5 shrink-0 place-items-center rounded text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <X className="size-3.5" />
        </button>
      </div>

      <p className="truncate text-[10px] text-muted-foreground" title={file.name}>
        {file.name} · {prettyBytes(file.size)}
      </p>

      {/* 主指令:视觉上必须压倒周围的解释文字,它是这块 UI 唯一要求用户执行的东西 */}
      <div className="rounded-md bg-background/70 px-2 py-1.5">
        <p className="text-[11px] font-semibold text-foreground">File → Export → glTF (.glb)</p>
        <p className="mt-0.5 text-[10px] text-muted-foreground">勾选纹理,导出后直接拖到下方</p>
      </div>

      <p className="text-[10px] leading-relaxed text-muted-foreground">
        .c4d 是 Maxon 闭源格式,服务端读不了。
        <span className="text-foreground">从 C4D 导出反而保真度最高</span>
        ——生成器、变形器、克隆都会算成真几何。
      </p>

      <div>
        <button
          type="button"
          onClick={() => setMoreOpen((v) => !v)}
          aria-expanded={moreOpen}
          className="flex items-center gap-0.5 text-[10px] text-muted-foreground hover:text-foreground"
        >
          <ChevronDown className={`size-3 transition-transform ${moreOpen ? "rotate-180" : ""}`} />
          其他情况
        </button>
        {moreOpen ? (
          <ul className="mt-1 space-y-0.5 pl-3.5 text-[10px] leading-relaxed text-muted-foreground">
            <li>· 贴图是外链的工程 → 用「另存工程(含资源)」打包成 zip 上传</li>
            <li>· 导不出 glTF → 用 FBX 并勾选 Embed Textures(嵌入贴图)</li>
            <li>· 只做打样、不要贴图 → 直接导 STL 也行</li>
          </ul>
        ) : null}
      </div>

      <button
        type="button"
        onClick={onPark}
        className="text-[10px] text-muted-foreground underline underline-offset-2 hover:text-foreground"
      >
        没装 C4D?仍然存档此文件(不生成模型)
      </button>
    </section>
  );
}
