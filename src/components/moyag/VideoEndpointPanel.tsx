"use client";
/**
 * 个人中心 ·「视频模型接口」——用户自定义视频大模型的地址与密钥。
 *
 * 面向的是私有化部署 / 自带通道:把出片打到自己的显卡机或自己的 Seedance 账号上。
 * 两处刻意的设计:
 *  ① 密钥只显示打码值,编辑时留空=沿用旧密钥(永远拿不到明文,后端也不回);
 *  ② 顶部那句「服务器能访问到」不是客套话——发请求的是服务器不是浏览器,
 *     这是本功能最高频的误解,写在最显眼处比事后解释十次便宜。
 */
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { authFetch } from "@/store/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertTriangle, Loader2, Pencil, PlugZap, Plus, Server, Trash2 } from "@/components/moyag/icons";

interface VideoEndpoint {
  id: string;
  label: string;
  protocol: string;
  baseUrl: string;
  modelId: string;
  enabled: boolean;
  apiKeyMasked: string;
  createdAt: string;
}

const PROTOCOL_OPTIONS: { value: string; label: string; hint: string }[] = [
  { value: "moyag", label: "MOYAG 通用契约", hint: "自建 / 本地显卡服务,按下方文档实现两个接口即可" },
  { value: "seedance", label: "Seedance(火山方舟形态)", hint: "指向自己的 Seedance 账号或兼容网关" },
  { value: "kling", label: "可灵 Kling", hint: "可灵兼容网关" },
  { value: "vidu", label: "Vidu", hint: "Vidu 兼容网关" },
  { value: "grok", label: "Grok Imagine", hint: "Grok 兼容网关" },
  { value: "hailuo", label: "海螺 Hailuo", hint: "MiniMax 海螺兼容网关" },
];

const protocolLabel = (value: string) => PROTOCOL_OPTIONS.find((p) => p.value === value)?.label || value;

const EMPTY_FORM = { label: "", protocol: "moyag", baseUrl: "", apiKey: "", modelId: "", enabled: true };

export function VideoEndpointPanel() {
  const [items, setItems] = useState<VideoEndpoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<VideoEndpoint | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [testingId, setTestingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authFetch("/api/video-endpoints");
      if (res.ok) setItems((await res.json()).endpoints || []);
    } catch {
      /* 列表拉不到不弹错:个人中心还有别的卡片要看 */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setDialogOpen(true); };

  const openEdit = (item: VideoEndpoint) => {
    setEditing(item);
    // apiKey 留空 = 沿用旧密钥;这里绝不会有明文可填
    setForm({ ...EMPTY_FORM, ...item, apiKey: "" });
    setDialogOpen(true);
  };

  const save = async () => {
    setSaving(true);
    try {
      const res = await authFetch(
        editing ? `/api/video-endpoints/${editing.id}` : "/api/video-endpoints",
        { method: editing ? "PATCH" : "POST", body: JSON.stringify(form) }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || "保存失败");
        return;
      }
      toast.success(editing ? "已保存" : "接口已添加");
      setDialogOpen(false);
      await load();
    } catch {
      toast.error("保存失败,请稍后再试");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item: VideoEndpoint) => {
    if (!window.confirm(`删除「${item.label}」?正在用它生成的视频会中止。`)) return;
    try {
      const res = await authFetch(`/api/video-endpoints/${item.id}`, { method: "DELETE" });
      if (!res.ok) {
        toast.error("删除失败");
        return;
      }
      toast.success("已删除");
      await load();
    } catch {
      toast.error("删除失败,请稍后再试");
    }
  };

  const test = async (item: VideoEndpoint) => {
    setTestingId(item.id);
    try {
      // 路径叫 probe 不叫 test:仓库 .gitignore 有一条裸 `test` 规则,会把任何名为 test 的
      // 目录整个吞掉——叫 test 的话这个路由根本进不了版本库,线上直接 404(发车前实测撞到)
      const res = await authFetch(`/api/video-endpoints/${item.id}/probe`, { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || "测试失败");
        return;
      }
      if (data.reachable && !data.authRejected) toast.success(data.message);
      else toast.error(data.message);
    } catch {
      toast.error("测试失败,请稍后再试");
    } finally {
      setTestingId(null);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Server className="size-5 text-primary" />
          <h2 className="font-bold">视频模型接口</h2>
        </div>
        <Button size="sm" variant="flat" className="gap-1" onClick={openCreate}>
          <Plus className="size-4" /> 新增接口
        </Button>
      </div>

      <p className="mb-4 text-sm text-muted-foreground leading-relaxed">
        把视频生成打到你自己的通道上——可以是自己的 Seedance 账号，也可以是本地显卡服务器。
        配好后会出现在画布「模型偏好 · 视频」里，选中即用。
        <span className="text-foreground">走自己的接口不消耗积分。</span>
      </p>

      <div className="mb-4 flex gap-2 rounded-xl bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-700 dark:text-amber-400">
        <AlertTriangle className="mt-0.5 size-4 shrink-0" />
        <div>
          地址必须是<strong>服务器能访问到</strong>的，不是你本机浏览器能打开就行。
          局域网地址（如 <code>192.168.x.x</code>）只有在服务器与显卡机同网段时才通；
          否则请把服务映射到公网或用内网穿透。填好后点「测试连接」可以立刻验证。
        </div>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" /> 加载中…
        </div>
      ) : items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border py-8 text-center text-sm text-muted-foreground">
          还没有自定义接口，点右上角「新增接口」开始
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="rounded-xl border border-border p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{item.label}</span>
                <Badge variant="outline" className="text-[11px]">{protocolLabel(item.protocol)}</Badge>
                {item.enabled ? (
                  <Badge className="bg-emerald-500/15 text-[11px] text-emerald-600">已启用</Badge>
                ) : (
                  <Badge variant="secondary" className="text-[11px]">已停用</Badge>
                )}
                <div className="ml-auto flex items-center gap-1">
                  <Button size="sm" variant="ghost" className="gap-1 hover:bg-[#C94E58]/10 dark:hover:bg-[#C94E58]/10 hover:text-[#E87D70] focus-visible:ring-[#C94E58]/30 focus-visible:border-[#C94E58]/60" disabled={testingId === item.id} onClick={() => test(item)}>
                    {testingId === item.id ? <Loader2 className="size-4 animate-spin" /> : <PlugZap className="size-4" />}
                    测试连接
                  </Button>
                  <Button size="sm" variant="ghost" className="hover:bg-[#C94E58]/10 dark:hover:bg-[#C94E58]/10 hover:text-[#E87D70] focus-visible:ring-[#C94E58]/30 focus-visible:border-[#C94E58]/60" aria-label="编辑" onClick={() => openEdit(item)}>
                    <Pencil className="size-4" />
                  </Button>
                  <Button size="sm" variant="ghost" className="hover:bg-[#C94E58]/10 dark:hover:bg-[#C94E58]/10 hover:text-[#E87D70] focus-visible:ring-[#C94E58]/30 focus-visible:border-[#C94E58]/60" aria-label="删除" onClick={() => remove(item)}>
                    <Trash2 className="size-4 text-[#C94E58]" />
                  </Button>
                </div>
              </div>
              <div className="mt-2 grid gap-1 text-xs text-muted-foreground sm:grid-cols-2">
                <div className="truncate">地址：<span className="text-foreground">{item.baseUrl}</span></div>
                <div className="truncate">模型：<span className="text-foreground">{item.modelId}</span></div>
                <div className="truncate">密钥：<span className="text-foreground">{item.apiKeyMasked}</span></div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? "编辑接口" : "新增视频模型接口"}</DialogTitle>
            <DialogDescription>
              {PROTOCOL_OPTIONS.find((p) => p.value === form.protocol)?.hint}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-3 py-2">
            <label className="grid gap-1 text-xs">
              <span className="text-muted-foreground">名称</span>
              <Input
                value={form.label}
                maxLength={40}
                placeholder="公司 4090 机器"
                onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
              />
            </label>

            <label className="grid gap-1 text-xs">
              <span className="text-muted-foreground">接口类型</span>
              <Select value={form.protocol} onValueChange={(v) => setForm((f) => ({ ...f, protocol: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PROTOCOL_OPTIONS.map((p) => (
                    <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>

            <label className="grid gap-1 text-xs">
              <span className="text-muted-foreground">接口地址</span>
              <Input
                value={form.baseUrl}
                placeholder="http://192.168.1.50:8080"
                onChange={(e) => setForm((f) => ({ ...f, baseUrl: e.target.value }))}
              />
            </label>

            <label className="grid gap-1 text-xs">
              <span className="text-muted-foreground">
                API Key{editing ? "（留空则沿用原密钥）" : ""}
              </span>
              <Input
                type="password"
                value={form.apiKey}
                placeholder={editing ? "不修改就留空" : "sk-…"}
                onChange={(e) => setForm((f) => ({ ...f, apiKey: e.target.value }))}
              />
            </label>

            <label className="grid gap-1 text-xs">
              <span className="text-muted-foreground">模型名称（下发给接口的 model 值）</span>
              <Input
                value={form.modelId}
                placeholder="wan2.2-t2v"
                onChange={(e) => setForm((f) => ({ ...f, modelId: e.target.value }))}
              />
            </label>

            <label className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">启用</span>
              <Switch checked={form.enabled} onCheckedChange={(v) => setForm((f) => ({ ...f, enabled: v }))} />
            </label>
          </div>

          <DialogFooter>
            <Button variant="ghost" onClick={() => setDialogOpen(false)}>取消</Button>
            <Button disabled={saving} onClick={save} className="gap-1">
              {saving && <Loader2 className="size-4 animate-spin" />}保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
