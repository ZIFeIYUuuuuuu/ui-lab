"use client";
import { useEffect, useRef, useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Switch } from "@/components/ui/switch";
import { Check } from "@/components/moyag/icons";
import { enabledCatalog, setDynamicModels, type ModelEntry } from "@/config/model-registry";
import { sortCatalogByRecency } from "@/lib/model-order";
import { videoModelNeedsReferenceImage } from "@/lib/video-caps";
import { authFetch } from "@/store/auth";

type ModelKind = "image" | "video";

/** /api/models/catalog 在 ModelEntry 上附带的可用性字段(见 lib/model-availability)。
 *  auto/description 由自动同步写入(见 lib/model-autosync):灰显条目用 description 显示"为什么不能用"。 */
type CatalogEntry = ModelEntry & { available?: boolean; unavailableReason?: string | null };

/** 个人中心配好的自定义视频接口;选中后以 custom:<id> 形态下发。 */
interface CustomEndpoint {
  id: string;
  label: string;
  protocol: string;
  modelId: string;
  enabled: boolean;
}

interface Props {
  isOpen: boolean;
  onToggle: () => void;
  activeKind: ModelKind;
  setActiveKind: (kind: ModelKind) => void;
  autoModel: boolean;
  setAutoModel: (value: boolean) => void;
  selectedModel: string | null;
  setSelectedModel: (modelKey: string, modelLabel: string) => void;
}

const TABS: { kind: ModelKind; label: string }[] = [
  { kind: "image", label: "图片" },
  { kind: "video", label: "视频" },
];

const MODEL_LIST_TEXT = "text-white";
const MODEL_LIST_MUTED_TEXT = "text-gray-300";

export function ModelPreferencePanel({
  isOpen,
  onToggle,
  activeKind,
  setActiveKind,
  autoModel,
  setAutoModel,
  selectedModel,
  setSelectedModel,
}: Props) {
  // catalog 是服务端判过可用性的版本:不可用(false)的模型直接不出现在列表里。
  // 拉取失败时退回本地静态清单,保持既有行为(不然后端一抖选择器就空了)。
  const [catalogByKind, setCatalogByKind] = useState<Partial<Record<ModelKind, CatalogEntry[]>>>({});
  // 拉取完成(成功或失败)前不渲染平台列表:否则不可用模型会先闪一下再消失。
  const [catalogChecked, setCatalogChecked] = useState<Partial<Record<ModelKind, boolean>>>({});
  const [custom, setCustom] = useState<CustomEndpoint[]>([]);
  // 目录是按页签分次拉的,合并放进注册表动态层需要两边的结果都在手——用 ref 收口。
  const catalogRef = useRef<Partial<Record<ModelKind, CatalogEntry[]>>>({});

  // alimaas(参考生视频)是"必须带 1-3 张有序参考图"的通道,聊天/档位链路给不出这种输入;
  // 在这里放出去 = 用户钉了它却在别的门被静默丢弃或空图提交(审查实锤过两条这样的账单路径),
  // 故只在画布多选 → AI 视频浮窗露出,不进偏好面板。
  // 例外:百炼 MaaS 也托管 t2v 视频(Kling 3.0 / MiniMax H3),它们零参考合法,理应可选;
  // 判据按"是否必须带参考图"而非 channel 名(2026-11-06 定策:百炼有的走百炼)。
  const staticCatalog: CatalogEntry[] = enabledCatalog(activeKind);
  // 最新在前(见 lib/model-order):自动同步进来的排最前,再按版本号降序。
  const models: CatalogEntry[] = sortCatalogByRecency(
    (catalogByKind[activeKind] ?? staticCatalog)
      .filter((m) => m.vendor !== "alimaas" || !videoModelNeedsReferenceImage(m.id))
      .filter((m) => m.available !== false)
  );

  const selectModel = (modelKey: string, modelLabel: string) => {
    setSelectedModel(modelKey, modelLabel);
  };

  // 展开时拉一次带可用性的目录;按页签缓存,切回来不闪。失败静默(退回静态清单)。
  useEffect(() => {
    if (!isOpen) return;
    let alive = true;
    authFetch(`/api/models/catalog?category=${activeKind}`)
      .then(async (r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!alive || !Array.isArray(data?.models)) return;
        const entries = data.models as CatalogEntry[];
        catalogRef.current = { ...catalogRef.current, [activeKind]: entries };
        // 把目录灌进客户端注册表:自动同步来的模型不在源码表里,不灌的话
        // CanvasChatPanel 用 getModel(selectedModel) 判类别会查不到 → 用户钉住的模型
        // 被静默丢弃、回落"自动选模型"(按钮还高亮着,行为却变了)。
        setDynamicModels([...(catalogRef.current.image ?? []), ...(catalogRef.current.video ?? [])]);
        setCatalogByKind((prev) => ({ ...prev, [activeKind]: entries }));
      })
      .catch(() => {})
      .finally(() => {
        // 成功/失败都置位:失败时退回静态清单,不把用户卡在 loading
        if (alive) setCatalogChecked((prev) => ({ ...prev, [activeKind]: true }));
      });
    return () => { alive = false; };
  }, [isOpen, activeKind]);

  // 只在视频页签展开时拉一次:图片档位没有自定义接口这回事,匿名/未配置一律静默空列表
  useEffect(() => {
    if (!isOpen || activeKind !== "video") return;
    let alive = true;
    authFetch("/api/video-endpoints")
      .then(async (r) => {
        if (!r.ok || !alive) return;
        const data = await r.json();
        if (alive) setCustom((data.endpoints || []).filter((e: CustomEndpoint) => e.enabled));
      })
      .catch(() => {});
    return () => { alive = false; };
  }, [isOpen, activeKind]);

  return (
    <div className="overflow-hidden bg-transparent text-card-foreground">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between px-3 py-2 text-xs transition-colors hover:bg-muted/50"
      >
        <span>模型偏好</span>
        <span className="text-muted-foreground">{isOpen ? "收起" : "展开"}</span>
      </button>
      {isOpen && (
        <div className="space-y-3 border-t p-3">
          <ToggleGroup
            type="single"
            value={activeKind}
            onValueChange={(v) => v && setActiveKind(v as ModelKind)}
            className="w-full"
          >
            {TABS.map((tab) => (
              <ToggleGroupItem key={tab.kind} value={tab.kind} className="text-xs">
                {tab.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>

          <label className="flex items-center justify-between text-xs">
            <span>自动选择模型</span>
            <Switch checked={autoModel} onCheckedChange={setAutoModel} />
          </label>

          {autoModel && (
            <p className="rounded-md bg-orange-50 dark:bg-orange-950/30 px-2 py-1 text-[10px] text-orange-600 dark:text-orange-400">
              已开启自动选择，系统将按任务自动挑选模型。
            </p>
          )}

          <div className="moyag-scroll-hidden max-h-56 overflow-y-auto border-y border-border/60">
            {activeKind === "video" && custom.length > 0 && (
              <>
                <p className={`px-2 py-1.5 text-[10px] font-medium ${MODEL_LIST_MUTED_TEXT}`}>我的接口</p>
                {custom.map((endpoint) => {
                  const key = `custom:${endpoint.id}`;
                  const selected = selectedModel === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => selectModel(key, endpoint.label)}
                      className={`w-full border-b border-border/60 bg-transparent p-2 text-left text-[11px] ${MODEL_LIST_TEXT} transition-colors ${
                        selected && !autoModel ? "bg-muted" : ""
                      } hover:bg-muted/50`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="min-w-0 flex-1 truncate">{endpoint.label}</span>
                        <span className="shrink-0 text-[10px] text-emerald-500">自建</span>
                        {selected && !autoModel && <Check className="size-3.5 shrink-0 text-[#C94E58]" />}
                      </div>
                      <p className={`mt-1 truncate text-[10px] ${MODEL_LIST_MUTED_TEXT}`}>
                        {endpoint.protocol} · {endpoint.modelId} · 不计费
                      </p>
                    </button>
                  );
                })}
                <p className={`px-2 py-1.5 text-[10px] font-medium ${MODEL_LIST_MUTED_TEXT}`}>平台模型</p>
              </>
            )}
            {!catalogChecked[activeKind] && (
              <p className={`px-2 py-3 text-[11px] ${MODEL_LIST_MUTED_TEXT}`}>正在检查模型可用性…</p>
            )}
            {/* 上限给足:自动同步会把上游新模型补进来,48 条会从尾部把新模型截掉。 */}
            {catalogChecked[activeKind] && models.slice(0, 200).map((model) => {
              const selected = selectedModel === model.id;
              return (
                <button
                  key={model.id}
                  type="button"
                  onClick={() => selectModel(model.id, model.name)}
                  className={`w-full border-b border-border/60 bg-transparent p-2 text-left text-[11px] ${MODEL_LIST_TEXT} transition-colors last:border-b-0 ${
                    selected && !autoModel ? "bg-muted" : ""
                  } hover:bg-muted/50`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="min-w-0 flex-1 truncate">{model.name}</span>
                    {activeKind === "video" && (
                      <span className="shrink-0 text-[10px] text-orange-500">视频</span>
                    )}
                    {selected && !autoModel && <Check className="size-3.5 shrink-0 text-[#C94E58]" />}
                  </div>
                  <p className={`mt-1 truncate text-[10px] ${MODEL_LIST_MUTED_TEXT}`}>
                    {`${model.vendor}${model.format ? ` · ${model.format}` : ""}`}
                  </p>
                </button>
              );
            })}
            {catalogChecked[activeKind] && models.length === 0 && (
              <p className={`px-2 py-3 text-[11px] ${MODEL_LIST_MUTED_TEXT}`}>暂无可用模型</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
