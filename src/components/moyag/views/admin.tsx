"use client";
/**
 * 平台管理后台 — 仅 platform_admin 可见(入口挂在个人中心)。
 * 用户管理(搜索/过滤/分页/封禁/调积分/改套餐/改角色/重置密码/详情)
 * + 租户总览 + 操作审计。所有请求走 authFetch,服务端另有 requirePlatformAdmin 兜底。
 */
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { useAuth, authFetch } from "@/store/auth";
import { useMoyag } from "@/store/moyag";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { isEnterKey } from "@/lib/ime-composition";
import { isPlatformAdmin } from "@/lib/auth/roles";
import { CreditCodesPanel } from "@/components/moyag/views/admin-credit-codes";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Ban, Box, Building2, CheckCircle2, Clapperboard, Coins, Copy, Crown, Eye, FolderOpen, KeyRound, Loader2,
  MoreHorizontal, RefreshCw, ScrollText, Search, ShieldAlert, ShieldCheck, Ticket, Users,
} from "@/components/moyag/icons";

// ── 类型(与 admin API 响应对齐) ──

interface AdminUser {
  id: string;
  email: string;
  phone: string | null;
  name: string | null;
  role: string;
  status: string;
  plan: string;
  credits: number;
  tenantId: string | null;
  createdAt: string;
  lastLoginIp: string | null;
  lastLoginAt: string | null;
  tenant: { name: string; slug: string } | null;
}

interface AdminTenant {
  id: string;
  name: string;
  slug: string;
  status: string;
  userCount: number;
  projectCount: number;
  createdAt: string;
}

interface AuditLog {
  id: string;
  adminEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  detailJson: string | null;
  createdAt: string;
}

interface UserDetail {
  user: AdminUser & { avatar: string | null; updatedAt: string };
  stats: { projectCount: number; brandCount: number; orderCount: number };
  recentOrders: { id: string; outTradeNo: string; amountFen: number; credits: number; status: string; createdAt: string }[];
  recentGenerations: { id: string; projectId: string; modelUsed: string | null; generationSeconds: number | null; createdAt: string; project: { title: string } }[];
  auditTrail: AuditLog[];
}

const ROLE_LABEL: Record<string, string> = { super_admin: "超级管理员", platform_admin: "平台管理员", tenant_admin: "租户管理员", member: "成员" };
const PLAN_LABEL: Record<string, string> = { free: "免费版", pro: "Pro 版", team: "Team 版" };
const ACTION_LABEL: Record<string, string> = {
  "user.update": "更新用户",
  "user.reset_password": "重置密码",
  "trace.read_conversation": "查看客户对话",
  "trace.read_account": "查看账号留痕",
  "project.soft_delete": "删除项目(留痕保留)",
};

const fmtTime = (s: string) => new Date(s).toLocaleString("zh-CN", { hour12: false });

// ── 主视图 ──

export function AdminView() {
  const authLoading = useAuth((s) => s.loading);
  const me = useAuth((s) => s.user);
  const go = useMoyag((s) => s.go);

  if (authLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!me || !isPlatformAdmin(me.role)) {
    return (
      <div className="flex-1 flex items-center justify-center animate-fade-in">
        <div className="rounded-2xl border border-border bg-card p-8 text-center max-w-sm">
          <ShieldAlert className="size-10 mx-auto text-muted-foreground mb-3" />
          <h2 className="font-bold mb-1">需要平台管理员权限</h2>
          <p className="text-sm text-muted-foreground mb-4">
            {me ? "当前账号不是平台管理员,无权访问管理后台。" : "请先登录平台管理员账号。"}
          </p>
          <Button variant="outline" size="sm" onClick={() => go("profile")}>前往个人中心</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto moyag-scroll animate-fade-in">
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-8">
        <div className="flex items-center gap-2 mb-6">
          <ShieldCheck className="size-6 text-primary" />
          <h1 className="text-xl font-bold">管理后台</h1>
          <Badge variant="secondary" className="ml-1">platform_admin</Badge>
        </div>

        <Tabs defaultValue="users">
          <TabsList className="mb-4">
            <TabsTrigger value="users" className="gap-1.5"><Users className="size-4" /> 用户管理</TabsTrigger>
            <TabsTrigger value="usage" className="gap-1.5"><Coins className="size-4" /> 用量</TabsTrigger>
            <TabsTrigger value="trace" className="gap-1.5"><Eye className="size-4" /> 留痕</TabsTrigger>
            <TabsTrigger value="tenants" className="gap-1.5"><Building2 className="size-4" /> 租户</TabsTrigger>
            <TabsTrigger value="audit" className="gap-1.5"><ScrollText className="size-4" /> 操作日志</TabsTrigger>
            <TabsTrigger value="content" className="gap-1.5"><FolderOpen className="size-4" /> 内容浏览</TabsTrigger>
            <TabsTrigger value="invite-codes" className="gap-1.5"><Ticket className="size-4" /> 邀请码</TabsTrigger>
          </TabsList>
          <TabsContent value="users"><UsersPanel selfId={me.id} /></TabsContent>
          <TabsContent value="usage"><UsagePanel /></TabsContent>
          <TabsContent value="trace"><TracePanel /></TabsContent>
          <TabsContent value="tenants"><TenantsPanel /></TabsContent>
          <TabsContent value="audit"><AuditPanel /></TabsContent>
          <TabsContent value="content"><ContentPanel /></TabsContent>
          <TabsContent value="invite-codes"><CreditCodesPanel /></TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

// ── 内容浏览(存储改造 T5:老板"管理员看所有画布/视频") ──

interface AdminProject {
  id: string;
  title: string;
  status: string;
  tenantId: string | null;
  updatedAt: string;
  _count?: { assets: number };
  tenant?: { name: string } | null;
  user?: { email: string; name: string | null } | null;
}

/** 全平台项目按租户分组;点开走既有画布/剪辑视图(逐资源门已有 platform_admin 绕过) */
function ContentPanel() {
  const go = useMoyag((s) => s.go);
  const [projects, setProjects] = useState<AdminProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authFetch("/api/projects?scope=all");
      const data = await res.json();
      if (res.ok) setProjects(data.projects || []);
      else toast.error(data.error || "内容加载失败");
    } catch {
      toast.error("内容加载失败");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const groups = useMemo(() => {
    const kw = q.trim().toLowerCase();
    const filtered = kw
      ? projects.filter((p) =>
          [p.title, p.tenant?.name, p.user?.email, p.user?.name].some((v) => v?.toLowerCase().includes(kw)),
        )
      : projects;
    const byTenant = new Map<string, { label: string; items: AdminProject[] }>();
    for (const p of filtered) {
      const key = p.tenantId ?? "__none__";
      const label = p.tenant?.name ?? (p.tenantId ? p.tenantId : "无租户(个人/演示池)");
      if (!byTenant.has(key)) byTenant.set(key, { label, items: [] });
      byTenant.get(key)!.items.push(p);
    }
    return [...byTenant.entries()].sort((a, b) => b[1].items.length - a[1].items.length);
  }, [projects, q]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="按项目/租户/属主搜索" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Button variant="outline" size="sm" onClick={() => void load()} disabled={loading}>
          <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
        </Button>
        <span className="text-xs text-muted-foreground">{projects.length} 个项目 · {groups.length} 个归属</span>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16"><Loader2 className="size-6 animate-spin text-muted-foreground" /></div>
      ) : (
        groups.map(([key, group]) => (
          <div key={key} className="rounded-xl border border-border overflow-hidden">
            <div className="flex items-center gap-2 bg-muted/50 px-4 py-2">
              <Building2 className="size-4 text-muted-foreground" />
              <span className="text-sm font-medium">{group.label}</span>
              <Badge variant="secondary">{group.items.length}</Badge>
            </div>
            <Table>
              <TableBody>
                {group.items.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium max-w-[280px] truncate">{p.title || "(未命名项目)"}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{p.user?.name || p.user?.email || "—"}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{p._count?.assets ?? 0} 资产</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{fmtTime(p.updatedAt)}</TableCell>
                    <TableCell className="text-right space-x-1 whitespace-nowrap">
                      <Button variant="ghost" size="sm" className="gap-1" onClick={() => go(p.status === "running" ? "agent-working" : "canvas", p.id)}>
                        <Eye className="size-4" /> 画布
                      </Button>
                      <Button variant="ghost" size="sm" className="gap-1" onClick={() => go("video-studio", p.id)}>
                        <Clapperboard className="size-4" /> 剪辑
                      </Button>
                      <Button variant="ghost" size="sm" className="gap-1" onClick={() => go("model3d", p.id)}>
                        <Box className="size-4" /> 3D
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ))
      )}
    </div>
  );
}

// ── 用户管理 ──

/** 列表请求参数整体作为一个 state:effect 只依赖它,改条件=换对象,无闭包陈旧问题 */
interface UsersReq { page: number; q: string; status: string; plan: string; n: number }

function UsersPanel({ selfId }: { selfId: string }) {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [total, setTotal] = useState(0);
  const [qInput, setQInput] = useState("");
  const [req, setReq] = useState<UsersReq>({ page: 1, q: "", status: "all", plan: "all", n: 0 });
  const [loading, setLoading] = useState(true);
  const limit = 20;

  // 弹窗状态:一次只开一个
  const [detailId, setDetailId] = useState<string | null>(null);
  const [creditsTarget, setCreditsTarget] = useState<AdminUser | null>(null);
  const [moveTarget, setMoveTarget] = useState<AdminUser | null>(null);
  const [resetTarget, setResetTarget] = useState<AdminUser | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ user: AdminUser; body: Record<string, unknown>; title: string; desc: string; withReason?: boolean } | null>(null);

  // 事件处理器里改条件并触发拉取(setState 全在事件上下文,不进 effect 同步链)
  const refresh = useCallback((patch?: Partial<Omit<UsersReq, "n">>) => {
    setLoading(true);
    setReq((r) => ({ ...r, ...patch, n: r.n + 1 }));
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const params = new URLSearchParams({ page: String(req.page), limit: String(limit) });
        if (req.q) params.set("q", req.q);
        if (req.status !== "all") params.set("status", req.status);
        if (req.plan !== "all") params.set("plan", req.plan);
        const res = await authFetch(`/api/admin/users?${params}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "加载失败");
        if (!alive) return;
        setUsers(data.users);
        setTotal(data.total);
      } catch (e) {
        if (alive) toast.error(e instanceof Error ? e.message : "加载用户列表失败");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [req]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  const patchUser = useCallback(async (id: string, body: Record<string, unknown>): Promise<boolean> => {
    try {
      const res = await authFetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "操作失败");
      toast.success("已更新");
      refresh();
      return true;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "操作失败");
      return false;
    }
  }, [refresh]);

  return (
    <div className="space-y-3">
      {/* 搜索与过滤 */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-52">
          <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={qInput}
            onChange={(e) => setQInput(e.target.value)}
            onKeyDown={(e) => { if (isEnterKey(e)) refresh({ q: qInput.trim(), page: 1 }); }}
            placeholder="搜索邮箱 / 名字 / 手机号,回车查询"
            className="pl-9"
          />
        </div>
        <Select value={req.status} onValueChange={(v) => refresh({ status: v, page: 1 })}>
          <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部状态</SelectItem>
            <SelectItem value="active">正常</SelectItem>
            <SelectItem value="suspended">已封禁</SelectItem>
          </SelectContent>
        </Select>
        <Select value={req.plan} onValueChange={(v) => refresh({ plan: v, page: 1 })}>
          <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部套餐</SelectItem>
            <SelectItem value="free">免费版</SelectItem>
            <SelectItem value="pro">Pro 版</SelectItem>
            <SelectItem value="team">Team 版</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" size="icon" onClick={() => refresh()} disabled={loading}>
          {loading ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
        </Button>
      </div>

      {/* 用户表 */}
      <div className="rounded-2xl border border-border bg-card overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>用户</TableHead>
              <TableHead>租户</TableHead>
              <TableHead>角色</TableHead>
              <TableHead>套餐</TableHead>
              <TableHead className="text-right">积分</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>注册时间</TableHead>
              <TableHead>最近登录</TableHead>
              <TableHead className="w-20 text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u.id} className={u.status === "suspended" ? "opacity-60" : ""}>
                <TableCell>
                  <div className="font-medium">{u.name || "—"}{u.id === selfId && <Badge variant="outline" className="ml-1.5 text-[10px]">我</Badge>}</div>
                  <div className="text-xs text-muted-foreground">{u.email}{u.phone ? ` · ${u.phone}` : ""}</div>
                </TableCell>
                <TableCell className="text-sm">{u.tenant?.name || "—"}</TableCell>
                <TableCell>
                  <Badge variant={isPlatformAdmin(u.role) ? "default" : "secondary"} className="text-[11px]">
                    {ROLE_LABEL[u.role] || u.role}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm">{PLAN_LABEL[u.plan] || u.plan}</TableCell>
                <TableCell className="text-right font-mono text-sm">{u.credits.toLocaleString()}</TableCell>
                <TableCell>
                  {u.status === "active"
                    ? <Badge className="bg-emerald-500/15 text-emerald-600 text-[11px] gap-1"><CheckCircle2 className="size-3" /> 正常</Badge>
                    : <Badge variant="destructive" className="text-[11px] gap-1"><Ban className="size-3" /> 封禁</Badge>}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">{fmtTime(u.createdAt)}</TableCell>
                <TableCell className="text-xs">
                  <div className="font-mono">{u.lastLoginIp || "—"}</div>
                  {u.lastLoginAt && <div className="text-muted-foreground">{fmtTime(u.lastLoginAt)}</div>}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" className="size-8" title="详情" onClick={() => setDetailId(u.id)}>
                      <Eye className="size-4" />
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="size-8"><MoreHorizontal className="size-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setCreditsTarget(u)}>
                          <Coins className="size-4 mr-2" /> 调整积分
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setConfirmAction({
                          user: u,
                          body: { plan: u.plan === "free" ? "pro" : u.plan === "pro" ? "team" : "free" },
                          title: "变更套餐",
                          desc: `将 ${u.email} 的套餐从 ${PLAN_LABEL[u.plan] || u.plan} 改为 ${PLAN_LABEL[u.plan === "free" ? "pro" : u.plan === "pro" ? "team" : "free"]}?`,
                        })}>
                          <Crown className="size-4 mr-2" /> 变更套餐
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          disabled={u.id === selfId}
                          onClick={() => setConfirmAction({
                            user: u,
                            body: { role: u.role === "member" ? "tenant_admin" : "member" },
                            title: "变更角色",
                            desc: `将 ${u.email} 的角色从 ${ROLE_LABEL[u.role] || u.role} 改为 ${u.role === "member" ? "租户管理员" : "成员"}?`,
                          })}>
                          <ShieldCheck className="size-4 mr-2" /> 变更角色
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setMoveTarget(u)}>
                          <Building2 className="size-4 mr-2" /> 移入租户
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setResetTarget(u)}>
                          <KeyRound className="size-4 mr-2" /> 重置密码
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {u.status === "active" ? (
                          <DropdownMenuItem
                            disabled={u.id === selfId}
                            className="text-destructive focus:text-destructive"
                            onClick={() => setConfirmAction({
                              user: u, body: { status: "suspended" }, withReason: true,
                              title: "封禁账号", desc: `封禁后 ${u.email} 将无法登录和调用任何接口。`,
                            })}>
                            <Ban className="size-4 mr-2" /> 封禁账号
                          </DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem onClick={() => setConfirmAction({
                            user: u, body: { status: "active" }, withReason: true,
                            title: "解除封禁", desc: `恢复 ${u.email} 的正常访问?`,
                          })}>
                            <CheckCircle2 className="size-4 mr-2" /> 解除封禁
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {users.length === 0 && !loading && (
              <TableRow><TableCell colSpan={9} className="text-center text-sm text-muted-foreground py-10">没有匹配的用户</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* 分页 */}
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>共 {total} 个用户 · 第 {req.page}/{totalPages} 页</span>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={req.page <= 1 || loading} onClick={() => refresh({ page: req.page - 1 })}>上一页</Button>
          <Button variant="outline" size="sm" disabled={req.page >= totalPages || loading} onClick={() => refresh({ page: req.page + 1 })}>下一页</Button>
        </div>
      </div>

      {/* 弹窗组 */}
      <UserDetailDialog id={detailId} onClose={() => setDetailId(null)} />
      <CreditsDialog target={creditsTarget} onClose={() => setCreditsTarget(null)} onSubmit={patchUser} />
      <MoveTenantDialog target={moveTarget} onClose={() => setMoveTarget(null)} onSubmit={patchUser} />
      <ResetPasswordDialog target={resetTarget} onClose={() => setResetTarget(null)} />
      <ConfirmActionDialog action={confirmAction} onClose={() => setConfirmAction(null)} onSubmit={patchUser} />
    </div>
  );
}

// ── 用户详情 ──

function UserDetailDialog({ id, onClose }: { id: string | null; onClose: () => void }) {
  return (
    <Dialog open={!!id} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader><DialogTitle>用户详情</DialogTitle></DialogHeader>
        {/* key=id:每次打开/换人都重挂载,无跨次残留状态 */}
        {id && <UserDetailBody key={id} id={id} />}
      </DialogContent>
    </Dialog>
  );
}

function UserDetailBody({ id }: { id: string }) {
  const [detail, setDetail] = useState<UserDetail | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const r = await authFetch(`/api/admin/users/${id}`);
        const data = await r.json();
        if (!r.ok) throw new Error(data.error || "加载失败");
        if (alive) setDetail(data);
      } catch (e) {
        if (alive) { setFailed(true); toast.error(e instanceof Error ? e.message : "加载详情失败"); }
      }
    })();
    return () => { alive = false; };
  }, [id]);

  const loading = !detail && !failed;

  return (
    <>
      {loading && <div className="py-10 text-center"><Loader2 className="size-6 animate-spin mx-auto text-muted-foreground" /></div>}
      {failed && !detail && <p className="py-8 text-center text-sm text-muted-foreground">详情加载失败,关闭后重试</p>}
      {detail && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-x-6 gap-y-1.5">
              <Field label="邮箱">{detail.user.email}</Field>
              <Field label="手机">{detail.user.phone || "—"}</Field>
              <Field label="名字">{detail.user.name || "—"}</Field>
              <Field label="租户">{detail.user.tenant ? `${detail.user.tenant.name} (${detail.user.tenant.slug})` : "—"}</Field>
              <Field label="角色">{ROLE_LABEL[detail.user.role] || detail.user.role}</Field>
              <Field label="套餐">{PLAN_LABEL[detail.user.plan] || detail.user.plan}</Field>
              <Field label="积分">{detail.user.credits.toLocaleString()}</Field>
              <Field label="状态">{detail.user.status === "active" ? "正常" : "已封禁"}</Field>
              <Field label="注册">{fmtTime(detail.user.createdAt)}</Field>
              <Field label="最近登录">{[detail.user.lastLoginAt && fmtTime(detail.user.lastLoginAt), detail.user.lastLoginIp].filter(Boolean).join(" · ") || "—"}</Field>
              <Field label="最近更新">{fmtTime(detail.user.updatedAt)}</Field>
              <Field label="项目 / 品牌">{detail.stats.projectCount} / {detail.stats.brandCount}</Field>
              <Field label="累计订单">{detail.stats.orderCount}</Field>
            </div>

            <Section title="最近充值订单">
              {detail.recentOrders.length === 0 && <Empty />}
              {detail.recentOrders.map((o) => (
                <div key={o.id} className="flex items-center justify-between py-1.5 border-b border-border last:border-0">
                  <span className="font-mono text-xs">{o.outTradeNo}</span>
                  <span>¥{(o.amountFen / 100).toFixed(2)} → {o.credits.toLocaleString()} 积分</span>
                  <Badge variant={o.status === "paid" ? "default" : "secondary"} className="text-[10px]">{o.status === "paid" ? "已支付" : "待支付"}</Badge>
                  <span className="text-xs text-muted-foreground">{fmtTime(o.createdAt)}</span>
                </div>
              ))}
            </Section>

            <Section title="最近生成记录">
              {detail.recentGenerations.length === 0 && <Empty />}
              {detail.recentGenerations.map((g) => (
                <div key={g.id} className="flex items-center justify-between py-1.5 border-b border-border last:border-0">
                  <span className="truncate max-w-48">{g.project.title}</span>
                  <span className="text-xs text-muted-foreground">{g.modelUsed || "—"}{g.generationSeconds ? ` · ${g.generationSeconds}s` : ""}</span>
                  <span className="text-xs text-muted-foreground">{fmtTime(g.createdAt)}</span>
                </div>
              ))}
            </Section>

            <Section title="被操作记录(最近 10 条)">
              {detail.auditTrail.length === 0 && <Empty />}
              {detail.auditTrail.map((a) => (
                <div key={a.id} className="py-1.5 border-b border-border last:border-0">
                  <div className="flex items-center justify-between">
                    <span>{ACTION_LABEL[a.action] || a.action} <span className="text-muted-foreground">by {a.adminEmail}</span></span>
                    <span className="text-xs text-muted-foreground">{fmtTime(a.createdAt)}</span>
                  </div>
                  {a.detailJson && <div className="text-xs text-muted-foreground font-mono mt-0.5 break-all">{a.detailJson}</div>}
                </div>
              ))}
            </Section>
          </div>
        )}
    </>
  );
}

// ── 调整积分 ──

function CreditsDialog({ target, onClose, onSubmit }: {
  target: AdminUser | null;
  onClose: () => void;
  onSubmit: (id: string, body: Record<string, unknown>) => Promise<boolean>;
}) {
  return (
    <Dialog open={!!target} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-sm">
        {/* key=用户 id:换目标即重挂载,表单天然回初始值,不需要 effect 重置 */}
        {target && <CreditsForm key={target.id} target={target} onClose={onClose} onSubmit={onSubmit} />}
      </DialogContent>
    </Dialog>
  );
}

function CreditsForm({ target, onClose, onSubmit }: {
  target: AdminUser;
  onClose: () => void;
  onSubmit: (id: string, body: Record<string, unknown>) => Promise<boolean>;
}) {
  const [delta, setDelta] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  const parsed = Number(delta);
  const valid = delta.trim() !== "" && Number.isInteger(parsed) && parsed !== 0;
  const preview = valid ? target.credits + parsed : null;

  const submit = async () => {
    if (!valid) return;
    setBusy(true);
    const ok = await onSubmit(target.id, { creditsDelta: parsed, ...(reason.trim() ? { reason: reason.trim() } : {}) });
    setBusy(false);
    if (ok) onClose();
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>调整积分</DialogTitle>
        <DialogDescription>{target.email} · 当前 {target.credits.toLocaleString()} 积分</DialogDescription>
      </DialogHeader>
      <div className="space-y-3 pt-1">
        <Input
          value={delta}
          onChange={(e) => setDelta(e.target.value)}
          placeholder="增量,正数加负数减,如 5000 或 -2000"
          inputMode="numeric"
        />
        {preview !== null && (
          <p className={`text-xs ${preview < 0 ? "text-destructive" : "text-muted-foreground"}`}>
            调整后:{preview.toLocaleString()} 积分{preview < 0 ? "(不能为负,无法提交)" : ""}
          </p>
        )}
        <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="原因(选填,写进审计日志,如:客诉补偿)" rows={2} />
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>取消</Button>
        <Button onClick={submit} disabled={!valid || (preview !== null && preview < 0) || busy}>
          {busy ? <Loader2 className="size-4 animate-spin" /> : "确认调整"}
        </Button>
      </DialogFooter>
    </>
  );
}

// ── 移入租户(多租户入伙的超管通道:同事归到一个租户,资料共享/成员花名册/画布分享才成立) ──

function MoveTenantDialog({ target, onClose, onSubmit }: {
  target: AdminUser | null;
  onClose: () => void;
  onSubmit: (id: string, body: Record<string, unknown>) => Promise<boolean>;
}) {
  return (
    <Dialog open={!!target} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-md">
        {/* key=target.id:换人整体重挂载,选择/原因从 useState 初值来,不在 effect 里同步 setState */}
        {target && <MoveTenantBody key={target.id} target={target} onClose={onClose} onSubmit={onSubmit} />}
      </DialogContent>
    </Dialog>
  );
}

function MoveTenantBody({ target, onClose, onSubmit }: {
  target: AdminUser;
  onClose: () => void;
  onSubmit: (id: string, body: Record<string, unknown>) => Promise<boolean>;
}) {
  const [tenants, setTenants] = useState<AdminTenant[]>([]);
  const [tenantId, setTenantId] = useState<string>(target.tenantId ?? "none");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  // 只拉租户清单(异步回调里 setState,不触发同步级联渲染)
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await authFetch("/api/admin/tenants");
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "加载失败");
        if (alive) setTenants(data.tenants || []);
      } catch (e) {
        if (alive) toast.error(e instanceof Error ? e.message : "加载租户列表失败");
      }
    })();
    return () => { alive = false; };
  }, []);

  const changed = tenantId !== (target.tenantId ?? "none");

  const submit = async () => {
    if (!changed) return;
    setBusy(true);
    const ok = await onSubmit(target.id, {
      tenantId: tenantId === "none" ? null : tenantId,
      ...(reason.trim() ? { reason: reason.trim() } : {}),
    });
    setBusy(false);
    if (ok) onClose();
  };

  return (
    <>
        <DialogHeader>
          <DialogTitle>移入租户</DialogTitle>
          <DialogDescription>
            {target?.email} 当前租户:{target?.tenant?.name || "无"}。移入后即可共享该租户的资料库、
            出现在成员花名册并可互相分享画布;原租户名下的品牌/上传资料留在原处不迁。
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <Select value={tenantId} onValueChange={setTenantId}>
            <SelectTrigger><SelectValue placeholder="选择目标租户" /></SelectTrigger>
            <SelectContent className="max-h-64">
              <SelectItem value="none">无租户(移出)</SelectItem>
              {tenants.map((t) => (
                <SelectItem key={t.id} value={t.id}>{t.name}({t.slug}) · {t.userCount} 人</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {target?.role === "tenant_admin" && changed && (
            <p className="text-xs text-muted-foreground">
              提示:租户管理员换租户会自动降为成员(入伙即成员);要让 TA 管新租户,移入后再改角色。
            </p>
          )}
          <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="原因(选填,写进审计日志,如:并入公司主租户)" rows={2} />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>取消</Button>
          <Button onClick={submit} disabled={!changed || busy}>
            {busy ? <Loader2 className="size-4 animate-spin" /> : "确认移入"}
          </Button>
        </DialogFooter>
    </>
  );
}

// ── 重置密码 ──

function ResetPasswordDialog({ target, onClose }: { target: AdminUser | null; onClose: () => void }) {
  return (
    <Dialog open={!!target} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-sm">
        {target && <ResetPasswordForm key={target.id} target={target} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}

function ResetPasswordForm({ target, onClose }: { target: AdminUser; onClose: () => void }) {
  const [tempPassword, setTempPassword] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const doReset = async () => {
    setBusy(true);
    try {
      const res = await authFetch(`/api/admin/users/${target.id}/reset-password`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "重置失败");
      setTempPassword(data.tempPassword);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "重置失败");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>重置密码</DialogTitle>
        <DialogDescription>{target.email}</DialogDescription>
      </DialogHeader>
      {tempPassword ? (
        <div className="space-y-3 pt-1">
          <p className="text-sm">新的临时密码(仅显示这一次):</p>
          <div className="flex items-center gap-2">
            <code className="flex-1 rounded-lg bg-accent px-3 py-2 font-mono text-sm select-all">{tempPassword}</code>
            <Button variant="outline" size="icon" onClick={() => { navigator.clipboard.writeText(tempPassword); toast.success("已复制"); }}>
              <Copy className="size-4" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">请转交用户,并提醒登录后立即在个人中心修改密码。</p>
          <DialogFooter><Button onClick={onClose}>完成</Button></DialogFooter>
        </div>
      ) : (
        <div className="space-y-3 pt-1">
          <p className="text-sm text-muted-foreground">将生成随机临时密码并立即生效,用户旧密码作废。用于用户忘记密码等排障场景。</p>
          <DialogFooter>
            <Button variant="outline" onClick={onClose}>取消</Button>
            <Button onClick={doReset} disabled={busy}>
              {busy ? <Loader2 className="size-4 animate-spin" /> : "生成临时密码"}
            </Button>
          </DialogFooter>
        </div>
      )}
    </>
  );
}

// ── 通用确认(封禁/解封/改角色/改套餐) ──

type PendingAction = { user: AdminUser; body: Record<string, unknown>; title: string; desc: string; withReason?: boolean };

function ConfirmActionDialog({ action, onClose, onSubmit }: {
  action: PendingAction | null;
  onClose: () => void;
  onSubmit: (id: string, body: Record<string, unknown>) => Promise<boolean>;
}) {
  return (
    <Dialog open={!!action} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-sm">
        {action && <ConfirmActionForm key={`${action.user.id}:${action.title}`} action={action} onClose={onClose} onSubmit={onSubmit} />}
      </DialogContent>
    </Dialog>
  );
}

function ConfirmActionForm({ action, onClose, onSubmit }: {
  action: PendingAction;
  onClose: () => void;
  onSubmit: (id: string, body: Record<string, unknown>) => Promise<boolean>;
}) {
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    const ok = await onSubmit(action.user.id, { ...action.body, ...(reason.trim() ? { reason: reason.trim() } : {}) });
    setBusy(false);
    if (ok) onClose();
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>{action.title}</DialogTitle>
        <DialogDescription>{action.desc}</DialogDescription>
      </DialogHeader>
      {action.withReason && (
        <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="原因(选填,写进审计日志)" rows={2} />
      )}
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>取消</Button>
        <Button onClick={submit} disabled={busy}>
          {busy ? <Loader2 className="size-4 animate-spin" /> : "确认"}
        </Button>
      </DialogFooter>
    </>
  );
}

// ── 租户总览 ──

function TenantsPanel() {
  const [tenants, setTenants] = useState<AdminTenant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await authFetch("/api/admin/tenants");
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "加载失败");
        if (alive) setTenants(data.tenants);
      } catch (e) {
        if (alive) toast.error(e instanceof Error ? e.message : "加载租户失败");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  return (
    <div className="rounded-2xl border border-border bg-card overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>名称</TableHead>
            <TableHead>slug</TableHead>
            <TableHead>状态</TableHead>
            <TableHead className="text-right">用户数</TableHead>
            <TableHead className="text-right">项目数</TableHead>
            <TableHead>创建时间</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tenants.map((t) => (
            <TableRow key={t.id}>
              <TableCell className="font-medium">{t.name}</TableCell>
              <TableCell className="font-mono text-xs">{t.slug}</TableCell>
              <TableCell>
                {t.status === "active"
                  ? <Badge className="bg-emerald-500/15 text-emerald-600 text-[11px]">正常</Badge>
                  : <Badge variant="destructive" className="text-[11px]">停用</Badge>}
              </TableCell>
              <TableCell className="text-right">{t.userCount}</TableCell>
              <TableCell className="text-right">{t.projectCount}</TableCell>
              <TableCell className="text-xs text-muted-foreground">{fmtTime(t.createdAt)}</TableCell>
            </TableRow>
          ))}
          {tenants.length === 0 && !loading && (
            <TableRow><TableCell colSpan={6} className="text-center text-sm text-muted-foreground py-10">暂无租户</TableCell></TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}

// ── 用量(账号 × API 模型 × 人民币) ──

interface UsageModelRow {
  category: string;
  vendor: string;
  model: string | null;
  tasks: number;
  credits: number;
  rmb: number;
}

interface UsageCategoryRow {
  key: string;
  label: string;
  count: number;
  credits: number;
  rmb: number;
  models: UsageModelRow[];
  unattributed: number;
}

interface UsageUserRow {
  id: string;
  email: string;
  name: string | null;
  tenantName: string | null;
  plan: string;
  balance: number;
  charged: number;
  refunded: number;
  net: number;
  rmb: number;
  categories: UsageCategoryRow[];
}

interface UsageSummary {
  rmbPerCredit: number;
  since: string | null;
  users: UsageUserRow[];
  totals: { charged: number; refunded: number; net: number; rmb: number };
  userCount: number;
}

// 不设"最近 24 小时":失败任务的兜底退款最迟 24h 才落账,窗口窄于这个周期
// 必然出现"只见退回不见扣费"的半截账,给再多注释也救不回直观性
const USAGE_RANGES = [
  { value: "all", label: "全部时间" },
  { value: "30", label: "最近 30 天" },
  { value: "7", label: "最近 7 天" },
];

/** 负数把符号放在 ¥ 前(−¥6.00),别渲染成 ¥-6.00。 */
const fmtRmb = (n: number) => `${n < 0 ? "−" : ""}¥${Math.abs(n).toFixed(2)}`;

function UsagePanel() {
  const [data, setData] = useState<UsageSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState("all");
  const [q, setQ] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  // 竞态守卫:同文件其它面板用 alive flag;这里还有手动刷新按钮,用请求序号表达同一语义,
  // 防止切换时间窗后慢请求后到、把旧窗口的数据盖在新标签下面
  const seq = useRef(0);

  const load = useCallback(async () => {
    const mySeq = ++seq.current;
    setLoading(true);
    try {
      const res = await authFetch(`/api/admin/usage${range === "all" ? "" : `?days=${range}`}`);
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || "加载失败");
      if (seq.current === mySeq) setData(body);
    } catch (e) {
      if (seq.current === mySeq) toast.error(e instanceof Error ? e.message : "加载用量失败");
    } finally {
      if (seq.current === mySeq) setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    if (!data) return [];
    const kw = q.trim().toLowerCase();
    if (!kw) return data.users;
    return data.users.filter(
      (u) =>
        u.email.toLowerCase().includes(kw) ||
        (u.name ?? "").toLowerCase().includes(kw) ||
        (u.tenantName ?? "").toLowerCase().includes(kw)
    );
  }, [data, q]);

  // 合计随搜索走:表里筛剩谁就合计谁,别把全平台数字压在过滤后的表头上误导人
  const shown = useMemo(() => {
    const rate = data?.rmbPerCredit ?? 0.1;
    const t = filtered.reduce(
      (s, u) => ({ charged: s.charged + u.charged, refunded: s.refunded + u.refunded, net: s.net + u.net }),
      { charged: 0, refunded: 0, net: 0 }
    );
    return { ...t, rmb: Math.round(t.net * rate * 100) / 100 };
  }, [filtered, data]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative">
          <Search className="size-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="搜索邮箱 / 名字 / 租户" className="pl-8 w-64" />
        </div>
        <Select value={range} onValueChange={setRange}>
          <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            {USAGE_RANGES.map((o) => (
              <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button variant="outline" size="sm" onClick={() => void load()} disabled={loading}>
          {loading ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
        </Button>
        {data && (
          <span className="ml-auto text-sm text-muted-foreground">
            合计净消耗 <b className="text-foreground">{shown.net.toLocaleString()}</b> 积分
            ≈ <b className="text-foreground">{fmtRmb(shown.rmb)}</b>
            <span className="ml-2 text-xs">(按 1 积分 = ¥{data.rmbPerCredit} 折算)</span>
          </span>
        )}
      </div>

      {data && (range !== "all" || data.userCount > data.users.length) && (
        <div className="text-xs text-muted-foreground space-y-0.5">
          {range !== "all" && (
            <div>时间窗按流水落账时间统计;窗口内的退回可能对应窗口外的扣费,净消耗为两者之差。</div>
          )}
          {data.userCount > data.users.length && (
            <div>账号数超出单页上限,仅统计最早的 {data.users.length} 个(共 {data.userCount} 个)。</div>
          )}
        </div>
      )}

      <div className="rounded-2xl border border-border bg-card overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>账号</TableHead>
              <TableHead>租户</TableHead>
              <TableHead className="text-right">扣费(积分)</TableHead>
              <TableHead className="text-right">退回</TableHead>
              <TableHead className="text-right">净消耗</TableHead>
              <TableHead className="text-right">≈人民币</TableHead>
              <TableHead className="text-right">余额</TableHead>
              <TableHead className="w-20" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((u) => (
              <Fragment key={u.id}>
                <TableRow className="cursor-pointer" onClick={() => setExpanded(expanded === u.id ? null : u.id)}>
                  <TableCell>
                    <div className="font-medium">{u.email}</div>
                    {u.name && <div className="text-xs text-muted-foreground">{u.name}</div>}
                  </TableCell>
                  <TableCell className="text-sm">{u.tenantName ?? "—"}</TableCell>
                  <TableCell className="text-right">{u.charged.toLocaleString()}</TableCell>
                  <TableCell className="text-right">
                    {u.refunded > 0 ? <span className="text-emerald-600">−{u.refunded.toLocaleString()}</span> : "—"}
                  </TableCell>
                  <TableCell className="text-right font-medium">{u.net.toLocaleString()}</TableCell>
                  <TableCell className="text-right font-medium">{fmtRmb(u.rmb)}</TableCell>
                  <TableCell className="text-right text-muted-foreground">{u.balance.toLocaleString()}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpanded(expanded === u.id ? null : u.id);
                      }}
                    >
                      {expanded === u.id ? "收起" : "明细"}
                    </Button>
                  </TableCell>
                </TableRow>
                {expanded === u.id && (
                  <TableRow>
                    <TableCell colSpan={8} className="bg-muted/30 p-0">
                      <UsageDetail user={u} rate={data?.rmbPerCredit ?? 0.1} />
                    </TableCell>
                  </TableRow>
                )}
              </Fragment>
            ))}
            {filtered.length === 0 && !loading && (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-sm text-muted-foreground py-10">没有匹配的账号</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

/** 明细:类别行数字以账本为准;模型行来自任务表,是类别的拆解;拆不满时差额单列,不硬凑。 */
function UsageDetail({ user, rate }: { user: UsageUserRow; rate: number }) {
  if (user.categories.length === 0 && user.refunded === 0) {
    return <div className="px-6 py-4 text-sm text-muted-foreground">该账号暂无消费记录</div>;
  }
  const toRmb = (credits: number) => Math.round(credits * rate * 100) / 100;
  return (
    <div className="px-6 py-4">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-xs text-muted-foreground text-left">
            {/* 「笔数」不是「张数」:电商套图/Agent 批量是一笔扣 N 张的钱 */}
            <th className="py-1 font-normal">类别 / 模型</th>
            <th className="py-1 font-normal text-right">笔数</th>
            <th className="py-1 font-normal text-right">积分</th>
            <th className="py-1 font-normal text-right">≈人民币</th>
          </tr>
        </thead>
        <tbody>
          {user.categories.map((c) => (
            <Fragment key={c.key}>
              <tr className="border-t border-border/60">
                <td className="py-1.5 font-medium">{c.label}</td>
                <td className="py-1.5 text-right">{c.count}</td>
                <td className="py-1.5 text-right">{c.credits}</td>
                <td className="py-1.5 text-right">{fmtRmb(c.rmb)}</td>
              </tr>
              {c.models.map((m) => (
                <tr key={`${c.key}:${m.vendor}:${m.model ?? ""}`} className="text-muted-foreground">
                  <td className="py-1 pl-5 font-mono text-xs">└ {m.vendor === "pending" ? "(提交中)" : m.vendor}{m.model ? ` · ${m.model}` : ""}</td>
                  <td className="py-1 text-right text-xs">{m.tasks}</td>
                  <td className="py-1 text-right text-xs">{m.credits}</td>
                  <td className="py-1 text-right text-xs">{fmtRmb(m.rmb)}</td>
                </tr>
              ))}
              {c.unattributed !== 0 && (c.models.length > 0 || c.unattributed < 0) && (
                // 只在「拆了一部分没拆完」或负数异常时展示:图片这类天生没有模型明细的类别,
                // 常驻一行"未按模型归因"只会让人以为出了错。负数=模型行合计超过账本,必须亮出来
                <tr className={c.unattributed > 0 ? "text-muted-foreground" : "text-amber-600"}>
                  <td className="py-1 pl-5 text-xs">└ {c.unattributed > 0 ? "(未按模型归因)" : "(模型明细超出账本,请核对)"}</td>
                  <td className="py-1 text-right text-xs">—</td>
                  <td className="py-1 text-right text-xs">{c.unattributed}</td>
                  <td className="py-1 text-right text-xs">{fmtRmb(toRmb(c.unattributed))}</td>
                </tr>
              )}
            </Fragment>
          ))}
          {user.refunded > 0 && (
            <tr className="border-t border-border/60 text-emerald-600">
              <td className="py-1.5">失败退回</td>
              <td className="py-1.5 text-right">—</td>
              <td className="py-1.5 text-right">−{user.refunded}</td>
              <td className="py-1.5 text-right">−{fmtRmb(toRmb(user.refunded))}</td>
            </tr>
          )}
          <tr className="border-t border-border font-medium">
            <td className="py-1.5">净消耗</td>
            <td className="py-1.5 text-right" />
            <td className="py-1.5 text-right">{user.net}</td>
            <td className="py-1.5 text-right">{fmtRmb(user.rmb)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

// ── 留痕(AI 对话 / 生成的图片视频 / 剪辑产物) ──

interface TraceAccount {
  id: string;
  email: string;
  name: string | null;
  tenantName: string | null;
  projectCount: number;
  conversationCount: number;
  imageCount: number;
  videoCount: number;
  model3dCount: number;
}

interface TraceConversation {
  id: string;
  canvasId: string;
  projectId: string;
  projectTitle: string | null;
  title: string;
  messageCount: number;
  userCount: number;
  assistantCount: number;
  chars: number;
  firstAt: string | null;
  lastAt: string | null;
  malformed: boolean;
  projectDeleted: boolean;
  selfDeleted: boolean;
  updatedAt: string;
}

interface TraceMedia {
  kind: string;
  id: string;
  title: string;
  prompt: string | null;
  model: string | null;
  vendor: string | null;
  status: string | null;
  credits: number | null;
  url: string | null;
  location: string;
  locationLabel: string;
  durable: boolean;
  inlineOmitted?: boolean;
  archived?: boolean;
  archivedAt?: string | null;
  deletedByEmail?: string | null;
  projectTitle: string | null;
  createdAt: string;
}

interface TraceEdit {
  kind: string;
  id: string;
  projectTitle: string | null;
  mode: string | null;
  revision: number | null;
  clipCount: number;
  variantCount: number | null;
  status: string | null;
  url: string | null;
  location: string;
  locationLabel: string;
  durable: boolean;
  updatedAt: string;
}

interface TraceDetail {
  mode: "detail";
  account: { id: string; email: string; name: string | null; tenantName: string | null; credits: number };
  conversations: TraceConversation[];
  media: { images: TraceMedia[]; videos: TraceMedia[]; model3d: TraceMedia[] };
  edits: TraceEdit[];
  projectCount: number;
  summary: { conversationCount: number; messageCount: number; mediaCount: number; editCount: number; atRisk: number; fileCount: number; deletedProjectCount: number; archivedAssetCount: number };
  limits: {
    conversationsTruncated: boolean;
    imagesTruncated: boolean;
    videosTruncated: boolean;
    model3dTruncated: boolean;
    editsTruncated: boolean;
    unavailable: string[];
  };
}

interface TraceMessage {
  id: string | null;
  role: string;
  content: string;
  createdAt: string | null;
  referenceImageUrl?: string;
  referenceLocation?: string;
}

/** 自家字节才内联预览:第三方外链不自动请求(既不给对方送 referer,也免得一屏挂满死链) */
const previewable = (loc: string) => loc === "managed" || loc === "legacy-local" || loc === "builtin" || loc === "embedded";

function TracePanel() {
  const [accounts, setAccounts] = useState<TraceAccount[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [detail, setDetail] = useState<TraceDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [transcriptId, setTranscriptId] = useState<string | null>(null);
  const seq = useRef(0);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await authFetch("/api/admin/trace");
        const body = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(body.error || "加载失败");
        if (alive) setAccounts(body.accounts || []);
      } catch (e) {
        if (alive) toast.error(e instanceof Error ? e.message : "加载留痕总览失败");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  const openAccount = useCallback(async (id: string) => {
    const mySeq = ++seq.current;
    setSelected(id);
    // ⚠️必须先清空:否则新账号加载失败时,右侧会继续显示**上一个账号**的对话与产物,
    // 而左栏高亮已经换人 —— 把 A 的客户对话记到 B 头上,对合规面板是致命误读。
    setDetail(null);
    setDetailError(null);
    setDetailLoading(true);
    try {
      const res = await authFetch(`/api/admin/trace?userId=${encodeURIComponent(id)}`);
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || "加载失败");
      if (seq.current === mySeq) setDetail(body);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "加载账号留痕失败";
      if (seq.current === mySeq) {
        setDetailError(msg);
        toast.error(msg);
      }
    } finally {
      if (seq.current === mySeq) setDetailLoading(false);
    }
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-4">
      <div className="rounded-2xl border border-border bg-card p-2 h-fit max-h-[70vh] overflow-y-auto moyag-scroll">
        <div className="px-2 py-1.5 text-xs text-muted-foreground">选择账号({accounts.length})</div>
        {loading && <div className="px-2 py-6 text-center"><Loader2 className="size-4 animate-spin inline" /></div>}
        {accounts.map((a) => {
          const total = a.conversationCount + a.imageCount + a.videoCount + a.model3dCount;
          return (
            <button
              key={a.id}
              onClick={() => void openAccount(a.id)}
              className={`w-full text-left px-2.5 py-2 rounded-xl transition-colors ${selected === a.id ? "bg-primary/10" : "hover:bg-muted/60"}`}
            >
              <div className="text-sm font-medium truncate">{a.email}</div>
              <div className="text-[11px] text-muted-foreground truncate">
                {a.tenantName ?? "—"} · 对话 {a.conversationCount} · 产物 {a.imageCount + a.videoCount + a.model3dCount}
              </div>
              {total === 0 && <div className="text-[11px] text-muted-foreground/70">暂无留痕</div>}
            </button>
          );
        })}
      </div>

      <div className="min-w-0">
        {!selected && <div className="rounded-2xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">从左侧选择一个账号,查看它的全部留痕</div>}
        {detailLoading && <div className="rounded-2xl border border-border bg-card p-10 text-center"><Loader2 className="size-5 animate-spin inline" /></div>}
        {!detailLoading && selected && detailError && (
          <div className="rounded-2xl border border-border bg-card p-10 text-center space-y-3">
            <div className="text-sm text-muted-foreground">留痕加载失败:{detailError}</div>
            <Button variant="outline" size="sm" onClick={() => void openAccount(selected)}>
              <RefreshCw className="size-4 mr-1" /> 重试
            </Button>
          </div>
        )}
        {!detailLoading && selected && detail && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-border bg-card p-4">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-medium">{detail.account.email}</span>
                <span className="text-sm text-muted-foreground">{detail.account.tenantName ?? "—"}</span>
                <span className="ml-auto text-xs text-muted-foreground">项目 {detail.projectCount}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                <Badge variant="secondary">对话 {detail.summary.conversationCount} 段 / {detail.summary.messageCount} 条</Badge>
                <Badge variant="secondary">生成产物 {detail.summary.mediaCount}</Badge>
                <Badge variant="secondary">剪辑 {detail.summary.editCount}</Badge>
                {detail.summary.archivedAssetCount > 0 && (
                  <Badge className="bg-sky-500/15 text-sky-600">
                    {detail.summary.archivedAssetCount} 件产物已被客户删除,内容由归档保留
                  </Badge>
                )}
                {detail.summary.deletedProjectCount > 0 && (
                  // 措辞如实:软删除保住的是**项目/画布/对话**这条线。单张图片被逐件删除
                  // (/api/assets/[id])目前仍是物理删,别用"完整保留"给人虚假的安心。
                  <Badge className="bg-sky-500/15 text-sky-600">
                    {detail.summary.deletedProjectCount} 个项目已被客户删除,对话记录仍保留
                  </Badge>
                )}
                {/* 零产物的账号不能报绿:"全部产物均有云端底本"在一件都没有时是句空话,会被当成安心信号 */}
                {detail.summary.atRisk > 0
                  ? <Badge className="bg-amber-500/15 text-amber-600">{detail.summary.atRisk}/{detail.summary.fileCount} 件无云端底本</Badge>
                  : detail.summary.fileCount > 0
                    ? <Badge className="bg-emerald-500/15 text-emerald-600">{detail.summary.fileCount} 件产物均有云端底本</Badge>
                    : <Badge variant="secondary">尚无产物文件</Badge>}
                {detail.limits.unavailable?.length > 0 && (
                  <Badge variant="destructive">部分来源读取失败({detail.limits.unavailable.join(",")}),下列记录可能不全</Badge>
                )}
              </div>
            </div>

            <TraceSection title="AI 对话" count={detail.conversations.length} truncated={detail.limits.conversationsTruncated}>
              {detail.conversations.length === 0 ? <EmptyRow text="该账号还没有 AI 对话" /> : (
                <Table>
                  <TableHeader><TableRow>
                    <TableHead>对话</TableHead><TableHead>项目</TableHead>
                    <TableHead className="text-right">条数</TableHead><TableHead>最近</TableHead><TableHead className="w-20" />
                  </TableRow></TableHeader>
                  <TableBody>
                    {detail.conversations.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell className="text-sm">
                          {c.title}
                          {c.malformed && <Badge variant="destructive" className="ml-1 text-[10px]">记录异常</Badge>}
                          {c.selfDeleted && <Badge className="ml-1 bg-sky-500/15 text-sky-600 text-[10px]">客户已删</Badge>}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {c.projectTitle ?? "—"}
                          {c.projectDeleted && <Badge className="ml-1 bg-sky-500/15 text-sky-600 text-[10px]">已删除</Badge>}
                        </TableCell>
                        <TableCell className="text-right text-sm">{c.messageCount}</TableCell>
                        <TableCell className="text-xs text-muted-foreground whitespace-nowrap">{fmtTime(c.updatedAt)}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" onClick={() => setTranscriptId(c.id)}>查看全文</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </TraceSection>

            <TraceSection title="生成的图片 / 视频 / 3D" count={detail.summary.mediaCount} truncated={detail.limits.imagesTruncated || detail.limits.videosTruncated || detail.limits.model3dTruncated}>
              {detail.summary.mediaCount === 0 ? <EmptyRow text="该账号还没有生成产物" /> : (
                <MediaTable items={[...detail.media.images, ...detail.media.videos, ...detail.media.model3d]} />
              )}
            </TraceSection>

            <TraceSection title="剪辑产物" count={detail.edits.length} truncated={detail.limits.editsTruncated}>
              {detail.edits.length === 0 ? <EmptyRow text="该账号还没有剪辑记录" /> : (
                <Table>
                  <TableHeader><TableRow>
                    <TableHead>类型</TableHead><TableHead>项目</TableHead><TableHead className="text-right">素材/版本</TableHead>
                    <TableHead>成片</TableHead><TableHead>更新</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {detail.edits.map((e) => (
                      <TableRow key={`${e.kind}:${e.id}`}>
                        <TableCell className="text-sm">{e.kind === "manual" ? "人工剪辑" : `自动成片${e.mode ? `·${e.mode}` : ""}`}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{e.projectTitle ?? "—"}</TableCell>
                        <TableCell className="text-right text-sm">
                          {e.kind === "manual" ? `${e.clipCount} 素材 / v${e.revision ?? 0}` : `${e.variantCount ?? 0} 版本`}
                        </TableCell>
                        <TableCell><LocationBadge item={e} /></TableCell>
                        <TableCell className="text-xs text-muted-foreground whitespace-nowrap">{fmtTime(e.updatedAt)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </TraceSection>
          </div>
        )}
      </div>

      <TranscriptDialog id={transcriptId} onClose={() => setTranscriptId(null)} />
    </div>
  );
}

function TraceSection({ title, count, truncated, children }: { title: string; count: number; truncated: boolean; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden">
      <div className="px-4 py-2.5 flex items-center gap-2 border-b border-border">
        <span className="text-sm font-medium">{title}</span>
        <Badge variant="secondary" className="text-[11px]">{count}</Badge>
        {truncated && <span className="text-[11px] text-amber-600">仅显示最近部分</span>}
      </div>
      <div className="overflow-x-auto">{children}</div>
    </div>
  );
}

const EmptyRow = ({ text }: { text: string }) => <div className="px-4 py-8 text-center text-sm text-muted-foreground">{text}</div>;

function LocationBadge({ item }: { item: { location: string; locationLabel: string; durable: boolean } }) {
  if (item.location === "none") return <span className="text-xs text-muted-foreground">—</span>;
  const tone = item.durable ? "bg-emerald-500/15 text-emerald-600" : "bg-amber-500/15 text-amber-600";
  return <Badge className={`${tone} text-[11px] font-normal`}>{item.locationLabel}</Badge>;
}

function MediaTable({ items }: { items: TraceMedia[] }) {
  const KIND_LABEL: Record<string, string> = { image: "图片", video: "视频", model3d: "3D" };
  return (
    <Table>
      <TableHeader><TableRow>
        <TableHead className="w-16">预览</TableHead><TableHead>内容</TableHead><TableHead>模型</TableHead>
        <TableHead>存放</TableHead><TableHead className="text-right">积分</TableHead><TableHead>时间</TableHead>
      </TableRow></TableHeader>
      <TableBody>
        {items.map((m) => (
          <TableRow key={`${m.kind}:${m.id}`}>
            <TableCell>
              {m.kind === "image" && m.url && previewable(m.location)
                ? <img src={m.url} alt="" loading="lazy" className="size-10 rounded object-cover bg-muted" />
                : <div className="size-10 rounded bg-muted flex items-center justify-center text-[10px] text-muted-foreground">{KIND_LABEL[m.kind] ?? m.kind}</div>}
            </TableCell>
            <TableCell className="max-w-72">
              <div className="text-sm truncate flex items-center gap-1" title={m.prompt || m.title}>
                <span className="truncate">{m.title || m.prompt || "—"}</span>
                {m.archived && (
                  <Badge className="bg-sky-500/15 text-sky-600 text-[10px] shrink-0"
                         title={`客户已删除${m.deletedByEmail ? `(${m.deletedByEmail})` : ""}${m.archivedAt ? ` · ${fmtTime(m.archivedAt)}` : ""},内容由删除归档保留`}>
                    客户已删
                  </Badge>
                )}
              </div>
              <div className="text-[11px] text-muted-foreground truncate">
                {KIND_LABEL[m.kind] ?? m.kind}{m.projectTitle ? ` · ${m.projectTitle}` : ""}{m.status ? ` · ${m.status}` : ""}
                {m.inlineOmitted ? " · 内嵌大图,列表不下发原图" : ""}
              </div>
            </TableCell>
            <TableCell className="text-xs font-mono text-muted-foreground max-w-40 truncate" title={`${m.vendor ?? ""} ${m.model ?? ""}`}>
              {m.model || m.vendor || "—"}
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-1.5">
                <LocationBadge item={m} />
                {m.url && <a href={m.url} target="_blank" rel="noreferrer noopener" className="text-[11px] text-primary hover:underline">打开</a>}
              </div>
            </TableCell>
            {/* credits===0 是"这单没扣费",与图片的"天生没有此字段(null)"不是一回事 */}
            <TableCell className="text-right text-sm">{m.credits === null || m.credits === undefined ? "—" : m.credits}</TableCell>
            <TableCell className="text-xs text-muted-foreground whitespace-nowrap">{fmtTime(m.createdAt)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/** 对话全文。⚠️打开即在 AdminAuditLog 落一条「查看客户对话」——留痕系统自己也要留痕。 */
function TranscriptDialog({ id, onClose }: { id: string | null; onClose: () => void }) {
  return (
    <Dialog open={!!id} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-3xl">
        {/* 按 id 挂载子组件(同文件既有定式):关闭时不去 effect 里清 state,
            否则退场动画那 200ms 里内容先塌一次;也避开 set-state-in-effect */}
        {id && <TranscriptBody key={id} id={id} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}

function TranscriptBody({ id, onClose }: { id: string; onClose: () => void }) {
  const [data, setData] = useState<{ conversation: Record<string, string | null>; messages: TraceMessage[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await authFetch(`/api/admin/trace/conversation/${encodeURIComponent(id)}`);
        const body = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(body.error || "加载失败");
        if (alive) setData(body);
      } catch (e) {
        const msg = e instanceof Error ? e.message : "加载对话失败";
        if (alive) { setError(msg); toast.error(msg); }
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [id]);

  return (
    <>
      <DialogHeader>
        <DialogTitle>对话全文</DialogTitle>
        <DialogDescription>
          {data ? `${data.conversation.ownerEmail ?? "—"} · ${data.conversation.projectTitle ?? "—"} · ${data.messages.length} 条` : "加载中…"}
          <span className="block mt-1 text-[11px]">本次查看已记入操作日志。</span>
        </DialogDescription>
      </DialogHeader>
      <div className="max-h-[60vh] overflow-y-auto moyag-scroll space-y-3 pr-1">
        {loading && <div className="text-center py-8"><Loader2 className="size-5 animate-spin inline" /></div>}
        {error && !loading && <div className="text-center py-8 text-sm text-muted-foreground">{error}</div>}
        {data?.messages.map((m, i) => (
          <div key={m.id || i} className={`rounded-xl p-3 ${m.role === "user" ? "bg-primary/5" : "bg-muted/50"}`}>
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="secondary" className="text-[10px]">{m.role === "user" ? "客户" : m.role === "assistant" ? "AI" : m.role}</Badge>
              <span className="text-[11px] text-muted-foreground">{m.createdAt ? fmtTime(m.createdAt) : "—"}</span>
            </div>
            <div className="text-sm whitespace-pre-wrap break-words">{m.content || <span className="text-muted-foreground">(空)</span>}</div>
            {m.referenceImageUrl && (
              // 只对自家字节内联预览:参考图地址是客户可控的任意 https 域名,
              // 自动加载等于把"管理员何时看了这段对话"连同 IP/UA 送到对方服务器
              previewable(m.referenceLocation || "external")
                ? <img src={m.referenceImageUrl} alt="" loading="lazy" className="mt-2 max-h-40 rounded border border-border" />
                : <a href={m.referenceImageUrl} target="_blank" rel="noreferrer noopener"
                     className="mt-2 inline-block text-[11px] text-primary hover:underline break-all">
                    参考图(第三方外链,不自动加载):{m.referenceImageUrl.slice(0, 80)}
                  </a>
            )}
          </div>
        ))}
        {data && data.messages.length === 0 && !loading && (
          <div className="text-center py-8 text-sm text-muted-foreground">这段对话没有内容</div>
        )}
      </div>
      <DialogFooter><Button variant="outline" onClick={onClose}>关闭</Button></DialogFooter>
    </>
  );
}

// ── 操作日志 ──

function AuditPanel() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const limit = 20;

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await authFetch(`/api/admin/audit?page=${page}&limit=${limit}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "加载失败");
        if (!alive) return;
        setLogs(data.logs);
        setTotal(data.total);
      } catch (e) {
        if (alive) toast.error(e instanceof Error ? e.message : "加载日志失败");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [page]);

  // 翻页在事件处理器里置 loading(合法),effect 只随 page 拉数据
  const goPage = (p: number) => { setLoading(true); setPage(p); };

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const pretty = useMemo(() => (json: string | null) => {
    if (!json) return "—";
    try {
      const d = JSON.parse(json);
      const parts: string[] = [];
      for (const [k, [b, a]] of Object.entries((d.changes ?? {}) as Record<string, [unknown, unknown]>)) {
        parts.push(`${k}: ${String(b)} → ${String(a)}`);
      }
      if (d.reason) parts.push(`原因: ${d.reason}`);
      return parts.join(";") || "—";
    } catch {
      return json;
    }
  }, []);

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-border bg-card overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>时间</TableHead>
              <TableHead>管理员</TableHead>
              <TableHead>动作</TableHead>
              <TableHead>对象</TableHead>
              <TableHead>明细</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.map((l) => (
              <TableRow key={l.id}>
                <TableCell className="text-xs text-muted-foreground whitespace-nowrap">{fmtTime(l.createdAt)}</TableCell>
                <TableCell className="text-sm">{l.adminEmail}</TableCell>
                <TableCell><Badge variant="secondary" className="text-[11px]">{ACTION_LABEL[l.action] || l.action}</Badge></TableCell>
                <TableCell className="font-mono text-xs">{l.targetType}/{l.targetId.slice(0, 8)}…</TableCell>
                <TableCell className="text-xs text-muted-foreground max-w-72 truncate" title={pretty(l.detailJson)}>{pretty(l.detailJson)}</TableCell>
              </TableRow>
            ))}
            {logs.length === 0 && !loading && (
              <TableRow><TableCell colSpan={5} className="text-center text-sm text-muted-foreground py-10">还没有管理操作记录</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>共 {total} 条 · 第 {page}/{totalPages} 页</span>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1 || loading} onClick={() => goPage(page - 1)}>上一页</Button>
          <Button variant="outline" size="sm" disabled={page >= totalPages || loading} onClick={() => goPage(page + 1)}>下一页</Button>
        </div>
      </div>
    </div>
  );
}

// ── 小件 ──

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-3 py-1 border-b border-border/60">
      <span className="text-muted-foreground shrink-0">{label}</span>
      <span className="font-medium text-right break-all">{children}</span>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="font-semibold mb-1.5">{title}</h3>
      <div className="rounded-xl border border-border px-3 py-1">{children}</div>
    </div>
  );
}

function Empty() {
  return <p className="text-xs text-muted-foreground py-3 text-center">暂无记录</p>;
}
