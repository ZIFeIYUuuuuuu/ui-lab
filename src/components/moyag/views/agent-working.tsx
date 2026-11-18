"use client";
import { useEffect, useState } from "react";
import {
  ArrowLeft, ArrowRight, Loader2, CheckCircle2, Circle, XCircle, SkipForward,
  Cpu, PenTool, Search, Palette, Type, Image as ImageIcon, LayoutGrid, Box, ShieldCheck, Download,
} from "@/components/moyag/icons";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useMoyag } from "@/store/moyag";
import { authFetch } from "@/store/auth";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface AgentTask {
  id: string;
  agentType: string;
  title: string;
  status: string;
  output: string | null;
}

interface Asset {
  id: string;
  title: string;
  status: string;
  imageUrl: string | null;
}

interface AgentNode {
  type: string;
  label: string;
  icon: typeof Cpu;
  desc: string;
  children?: string[];
}

const AGENT_TREE: AgentNode[] = [
  { type: "pm", label: "Project Manager", icon: Cpu, desc: "解析 brief · 拆解任务 · 调度多 Agent" },
  { type: "visual", label: "Research + Brand + Visual", icon: Search, desc: "行业洞察 · 品牌策略 · 视觉方向" },
  { type: "copy", label: "Copywriting", icon: Type, desc: "中文广告文案 · 标题 · 卖点" },
  { type: "image", label: "Image Generation", icon: ImageIcon, desc: "生成多平台视觉资产" },
  { type: "layout", label: "Layout", icon: LayoutGrid, desc: "中文排版 · 画布组织" },
  { type: "mockup", label: "Mockup", icon: Box, desc: "包装盒 · 展架立牌 · 实物效果图" },
  { type: "compliance", label: "Compliance", icon: ShieldCheck, desc: "广告法 · 平台合规检查" },
  { type: "export", label: "Export", icon: Download, desc: "多平台尺寸包 · 品牌资产包" },
];

const STATUS_MESSAGES = [
  "正在理解你的目标用户",
  "正在拆解本次需要生成的素材",
  "正在分析适合小红书的视觉方向",
  "正在生成第一套主视觉",
  "正在统一颜色和字体",
  "正在检查中文文案和平台适配",
  "已生成素材，可继续修改",
];

function statusOf(tasks: AgentTask[], type: string): AgentTask | undefined {
  return tasks.find((t) => t.agentType === type);
}

// 资产三态:真图已出(imageUrl 非占位)/ 生成失败 / 生成中(仍是 /sample-assets 占位或无图)。
// 判据与后端 materializeAssetImages 一致(startsWith("/sample-assets/") = 未被真图替换的占位)。
function assetPhase(a: Asset): "real" | "failed" | "pending" {
  if (a.status === "failed") return "failed";
  if (a.imageUrl && !a.imageUrl.startsWith("/sample-assets/")) return "real";
  return "pending";
}

function StatusIcon({ status }: { status?: string }) {
  if (!status || status === "pending") return <Circle className="size-4 text-muted-foreground" />;
  if (status === "running") return <Loader2 className="size-4 text-[#E87D70] animate-spin" />;
  if (status === "done") return <CheckCircle2 className="size-4 text-emerald-500" />;
  if (status === "skipped") return <SkipForward className="size-4 text-muted-foreground" />;
  return <XCircle className="size-4 text-destructive" />;
}

export function AgentWorkingView() {
  const go = useMoyag((s) => s.go);
  const projectId = useMoyag((s) => s.currentProjectId);
  const [tasks, setTasks] = useState<AgentTask[]>([]);
  const [status, setStatus] = useState<string>("running");
  const [assets, setAssets] = useState<Asset[]>([]);
  const [msgIdx, setMsgIdx] = useState(0);

  useEffect(() => {
    if (!projectId) { go("home"); return; }
    let stop = false;
    const poll = async () => {
      try {
        // authFetch 带身份:项目已认人认租户,私产读面要 token(池内项目匿名照读不受影响)
        const res = await authFetch(`/api/projects/${projectId}`);
        const d = await res.json();
        if (stop) return;
        if (d.project) {
          setTasks(d.project.tasks || []);
          setStatus(d.project.status);
          setAssets(d.project.assets || []);
        }
      } catch { /* ignore */ }
    };
    poll();
    const id = setInterval(poll, 1500);
    return () => { stop = true; clearInterval(id); };
  }, [projectId, go]);

  useEffect(() => {
    if (status === "done") return;
    const id = setInterval(() => setMsgIdx((i) => (i + 1) % STATUS_MESSAGES.length), 2200);
    return () => clearInterval(id);
  }, [status]);

  const doneCount = tasks.filter((t) => t.status === "done" || t.status === "skipped").length;
  const total = AGENT_TREE.length;
  const progress = status === "done" ? 100 : Math.round((doneCount / total) * 100);

  const enterCanvas = () => go("canvas", projectId);

  return (
    <div className="flex-1 flex flex-col animate-fade-in">
      <div className="border-b border-border bg-card/50 px-4 md:px-6 py-3 flex items-center gap-3">
        <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => go("projects")}>
          <ArrowLeft className="size-4" /> 项目库
        </Button>
        <div className="flex-1">
          <h1 className="text-lg font-bold flex items-center gap-2">
            Agent 工作中
          </h1>
          <p className="text-xs text-muted-foreground">
            {status === "done" ? "全部 Agent 已完成，可进入画布编辑" : "实时查看每个子 Agent 的状态与脚本"}
          </p>
        </div>
        {status === "done" && (
          <Button onClick={enterCanvas} className="gap-1.5">
            进入画布 <ArrowRight className="size-4" />
          </Button>
        )}
      </div>

      <div className="flex-1 grid lg:grid-cols-[1fr_360px] gap-0">
        {/* 思维导图 */}
        <div className="p-4 md:p-8 overflow-y-auto moyag-scroll">
          {/* 进度 */}
          <div className="max-w-2xl mx-auto mb-8">
            <div className="flex items-center justify-between mb-2 text-sm">
              <span className="font-medium">
                {status === "done" ? "✅ 生成完成" : STATUS_MESSAGES[msgIdx]}
              </span>
              <span className="text-muted-foreground tabular-nums">{progress}%</span>
            </div>
            <Progress value={progress} className="h-2" />
            <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
              <span>已完成 {doneCount}/{total} Agent</span>
              <span>·</span>
              <span>已生成 {assets.length} 个资产</span>
            </div>
          </div>

          {/* 素材实时预览:占位先铺、真图逐张点亮(等待不再是空白 loading)。数据来自上面的 1.5s 轮询,
              判据 assetPhase 与后端一致;不在已挂载画布上做替换=规避画布 seed/自动保存/撤销的清库雷区。 */}
          {assets.length > 0 && (
            <div className="max-w-2xl mx-auto mb-8">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">素材实时预览</span>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {assets.filter((a) => assetPhase(a) === "real").length}/{assets.length} 已出图
                </span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                {assets.map((a) => {
                  const phase = assetPhase(a);
                  return (
                    <div key={a.id} className="group relative aspect-square overflow-hidden rounded-lg border border-border bg-muted/40">
                      {phase === "real" ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={a.imageUrl!} alt={a.title} className="size-full object-cover animate-fade-in" />
                      ) : phase === "failed" ? (
                        <div className="flex size-full flex-col items-center justify-center gap-1 text-muted-foreground">
                          <XCircle className="size-5 text-destructive/70" />
                          <span className="text-[10px]">生成失败</span>
                        </div>
                      ) : (
                        <div className="flex size-full flex-col items-center justify-center gap-1.5 animate-pulse">
                          <Loader2 className="size-5 animate-spin text-[#E87D70]/60" />
                          <span className="text-[10px] text-muted-foreground">生成中</span>
                        </div>
                      )}
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/55 to-transparent px-1.5 py-1 text-[10px] text-white/90">
                        {a.title}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 树 */}
          <div className="max-w-2xl mx-auto">
            <div className="relative">
              {AGENT_TREE.map((node, i) => {
                const t = statusOf(tasks, node.type);
                const isLast = i === AGENT_TREE.length - 1;
                return (
                  <div key={node.type} className="relative flex items-start gap-4 pb-6">
                    {/* 连线 */}
                    {!isLast && (
                      <div className="absolute left-[19px] top-10 bottom-0 w-px bg-border" />
                    )}
                    {/* 节点 */}
                    <div className={cn(
                      "relative z-10 size-10 rounded-xl flex items-center justify-center shrink-0 border-2 transition-colors",
                      t?.status === "done" ? "border-emerald-500 bg-emerald-500/10" :
                      t?.status === "running" ? "border-primary bg-accent/40" :
                      t?.status === "skipped" ? "border-muted bg-muted/30" :
                      t?.status === "failed" ? "border-destructive bg-destructive/10" :
                      "border-border bg-card"
                    )}>
                      <node.icon className={cn(
                        "size-5",
                        t?.status === "done" ? "text-emerald-600" :
                        t?.status === "running" ? "text-[#E87D70]" :
                        "text-muted-foreground"
                      )} />
                    </div>
                    {/* 内容 */}
                    <div className="flex-1 pt-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm">{node.label}</span>
                        <StatusIcon status={t?.status} />
                        {t?.status && t.status !== "pending" && (
                          <Badge variant="outline" className="text-[10px] py-0 h-5">
                            {t.status === "done" ? "完成" : t.status === "running" ? "进行中" : t.status === "skipped" ? "跳过" : t.status === "failed" ? "失败" : "等待"}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{node.desc}</p>
                      {t?.output && t.status === "done" && (
                        <div className="mt-2 text-[11px] text-muted-foreground bg-accent/30 rounded-lg px-2.5 py-1.5 max-h-16 overflow-hidden">
                          {t.output.length > 120 ? t.output.slice(0, 120) + "…" : t.output}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 右：当前状态 */}
        <div className="border-l border-border bg-card/30 p-4 md:p-6 space-y-4 moyag-scroll overflow-y-auto">
          <div>
            <h3 className="text-sm font-semibold mb-3">Agent 脚本</h3>
            <div className="space-y-2 font-mono text-[11px]">
              {tasks.length === 0 ? (
                <div className="text-muted-foreground">等待 Agent 启动…</div>
              ) : (
                tasks.map((t) => (
                  <div key={t.id} className="flex items-start gap-2">
                    <StatusIcon status={t.status} />
                    <div className="flex-1">
                      <span className="text-foreground">[{t.agentType}]</span>{" "}
                      <span className="text-muted-foreground">{t.title}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {status === "running" && (
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => { toast.info("已发送打断信号，Agent 将在当前阶段后暂停"); }}
            >
              中途打断 / 修改方向
            </Button>
          )}

          {status === "done" && (
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3 text-sm">
              <div className="font-semibold text-emerald-700 dark:text-emerald-400">生成完成</div>
              <p className="text-xs text-muted-foreground mt-1">
                共生成 {assets.length} 个资产，已通过合规检查。进入画布可继续编辑或导出。
              </p>
              <Button onClick={enterCanvas} size="sm" className="w-full mt-3 gap-1.5">
                <PenTool className="size-4" /> 进入画布
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
