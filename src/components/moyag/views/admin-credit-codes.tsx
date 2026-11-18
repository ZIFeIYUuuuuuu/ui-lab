"use client";
/**
 * 平台管理后台 · 积分邀请码面板(car1)。生成带面额(2000–3000)的注册码、列表、撤销。
 * 所有请求走 authFetch,服务端 requirePlatformAdmin 兜底。新组件、无既有漂移。
 */
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { authFetch } from "@/store/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Copy, Loader2, RefreshCw, Ticket, Ban } from "@/components/moyag/icons";

interface CreditCode {
  id: string;
  code: string | null;
  link: string;
  credits: number;
  maxUses: number;
  usedCount: number;
  note: string | null;
  status: "active" | "expired" | "revoked" | "exhausted" | "not_found";
  expiresAt: string;
  revokedAt: string | null;
  createdAt: string;
  redeemers: { userId: string; at: string }[];
}

const STATUS_LABEL: Record<string, string> = {
  active: "有效",
  expired: "已过期",
  revoked: "已撤销",
  exhausted: "已用完",
  not_found: "无效",
};

export function CreditCodesPanel() {
  const [codes, setCodes] = useState<CreditCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [credits, setCredits] = useState("2500");
  const [maxUses, setMaxUses] = useState("1");
  const [ttlDays, setTtlDays] = useState("30");
  const [note, setNote] = useState("");
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authFetch("/api/admin/invite-codes");
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "加载失败");
      setCodes(data.codes ?? []);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "加载失败");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const create = async () => {
    setCreating(true);
    try {
      const res = await authFetch("/api/admin/invite-codes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          credits: Number(credits),
          maxUses: Number(maxUses) || 1,
          ttlDays: Number(ttlDays) || 30,
          note: note.trim() || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "生成失败");
      toast.success(`已生成:${data.code.code}(${data.code.credits} 积分)`);
      setNote("");
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "生成失败");
    } finally {
      setCreating(false);
    }
  };

  const revoke = async (id: string) => {
    try {
      const res = await authFetch(`/api/admin/invite-codes/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("撤销失败");
      toast.success("已撤销");
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "撤销失败");
    }
  };

  const copy = (text: string, label: string) => {
    navigator.clipboard?.writeText(text).then(
      () => toast.success(`${label}已复制`),
      () => toast.error("复制失败"),
    );
  };

  return (
    <div className="space-y-4">
      {/* 生成表单 */}
      <div className="flex flex-wrap items-end gap-3 rounded-lg border p-3">
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">面额(积分)</label>
          <Select value={credits} onValueChange={setCredits}>
            <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="2000">2000</SelectItem>
              <SelectItem value="2500">2500</SelectItem>
              <SelectItem value="3000">3000</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">可用次数</label>
          <Input className="w-24" type="number" min={1} value={maxUses} onChange={(e) => setMaxUses(e.target.value)} />
        </div>
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">有效期(天)</label>
          <Input className="w-24" type="number" min={1} value={ttlDays} onChange={(e) => setTtlDays(e.target.value)} />
        </div>
        <div className="space-y-1 flex-1 min-w-40">
          <label className="text-xs text-muted-foreground">备注(渠道/客户)</label>
          <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="选填" />
        </div>
        <Button onClick={create} disabled={creating} className="gap-1.5">
          {creating ? <Loader2 className="size-4 animate-spin" /> : <Ticket className="size-4" />} 生成邀请码
        </Button>
        <Button variant="outline" size="icon" onClick={load} title="刷新"><RefreshCw className="size-4" /></Button>
      </div>

      {/* 列表 */}
      {loading ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" /> 加载中…</div>
      ) : codes.length === 0 ? (
        <div className="text-sm text-muted-foreground">暂无邀请码</div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>码 / 链接</TableHead>
              <TableHead>面额</TableHead>
              <TableHead>用量</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>备注</TableHead>
              <TableHead>过期</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {codes.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="font-mono text-xs">
                  <div className="flex items-center gap-1.5">
                    <span>{c.code ?? "(无法显示)"}</span>
                    {c.code && (
                      <>
                        <button onClick={() => copy(c.code!, "码")} title="复制码"><Copy className="size-3.5 text-muted-foreground hover:text-foreground" /></button>
                        <button onClick={() => copy(c.link, "链接")} title="复制注册链接"><Ticket className="size-3.5 text-muted-foreground hover:text-foreground" /></button>
                      </>
                    )}
                  </div>
                </TableCell>
                <TableCell className="tabular-nums">{c.credits}</TableCell>
                <TableCell className="tabular-nums">{c.usedCount}/{c.maxUses}</TableCell>
                <TableCell>
                  <Badge variant={c.status === "active" ? "default" : "secondary"}>{STATUS_LABEL[c.status] ?? c.status}</Badge>
                </TableCell>
                <TableCell className="max-w-32 truncate text-xs text-muted-foreground">{c.note ?? "—"}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{new Date(c.expiresAt).toLocaleDateString()}</TableCell>
                <TableCell className="text-right">
                  {c.status === "active" && (
                    <Button variant="ghost" size="sm" className="gap-1 text-destructive" onClick={() => revoke(c.id)}>
                      <Ban className="size-3.5" /> 撤销
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
