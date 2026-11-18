"use client";
import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import QRCode from "qrcode";
import { useAuth, authFetch, authHeaders } from "@/store/auth";
import { useMoyag } from "@/store/moyag";
import { AuthPage } from "@/components/moyag/AuthPage";
import { toast } from "sonner";
import { Crown, Settings2, CheckCircle2, Cpu, FileText, Loader2, LogOut, KeyRound, ShieldCheck, ChevronRight } from "@/components/moyag/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CreditsCard } from "@/components/moyag/credits-card";
import { CreditsWorkspace } from "@/components/moyag/credits-workspace";
import { consumeRechargeRequest } from "@/components/moyag/recharge-request";
import { AiLabelSettingsPanel } from "@/components/moyag/compliance/AiLabelSettingsPanel";
import { StyleProfilePanel } from "@/components/moyag/StyleProfilePanel";
import { VideoEndpointPanel } from "@/components/moyag/VideoEndpointPanel";
import { isPlatformAdmin } from "@/lib/auth/roles";

interface RechargeTier {
  amount_fen: number;
  credits: number;
  label: string;
  /** 服务端标记:限购档且当前账号已买过(展示置灰用,硬闸在下单侧) */
  purchased?: boolean;
}

type PaymentProvider = "wechat" | "alipay";

type WechatRechargeOrder = Readonly<{
  outTradeNo: string;
  amountFen: number;
  credits: number;
  qrDataUrl: string;
}>;

// 充值档位的展示元数据(纯前端包装,后端 /api/payment/tiers 与支付链路不感知)。
// 图/视频换算沿用定价页口径:约 10 积分/图、60 积分/视频。
// usd 是营销展示价(对齐定价页美元口径,x.99 定价);实际扣款仍走支付宝沙箱按 amount_fen 计。
const RECHARGE_TIER_META: Record<number, { name: string; desc: string; usd?: string; tag?: string; bonus?: string; popular?: boolean }> = {
  600: { name: "体验包", usd: "0.99", desc: "≈ 4 张图,每账号限购 1 次" },
  3000: { name: "入门包", usd: "4.99", desc: "≈ 20 张图 / 3 条视频" },
  9800: { name: "畅用包", usd: "13.99", tag: "热门", bonus: "7%", popular: true, desc: "≈ 70 张图 / 11 条视频" },
  29800: { name: "工作室包", usd: "41.99", tag: "超值", bonus: "15%", desc: "≈ 230 张图 / 38 条视频" },
};
// META 没配到的档按 1 美元 ≈ 7.2 元折算兜底,别摔回人民币展示
const tierUsd = (t: RechargeTier) => RECHARGE_TIER_META[t.amount_fen]?.usd ?? (t.amount_fen / 720).toFixed(2);

// 「大模型接口配置」卡按产品要求暂不对用户显示。只关渲染:/api/config 的取数、cfg 状态与
// 服务端配置链路一律保留,改回 true 即原样恢复。
const SHOW_LLM_CONFIG_CARD = false;

export function ProfileView() {
  const token = useAuth((s) => s.token);
  const loading = useAuth((s) => s.loading);
  const logout = useAuth((s) => s.logout);
  const authUser = useAuth((s) => s.user);
  const go = useMoyag((s) => s.go);
  const [me, setMe] = useState<{ name: string; email: string; credits: number; plan: string } | null>(null);
  const [cfg, setCfg] = useState<{ configured: boolean; apiUrl: string; model: string; imageConfigured: boolean } | null>(null);
  const [tiers, setTiers] = useState<RechargeTier[]>([]);
  const [rechargeOpen, setRechargeOpen] = useState(false);
  const [recharging, setRecharging] = useState<number | null>(null); // 在下单中的档位 amount_fen
  const [paymentProvider, setPaymentProvider] = useState<PaymentProvider>("wechat");
  const [wechatOrder, setWechatOrder] = useState<WechatRechargeOrder | null>(null);
  const [wechatPaid, setWechatPaid] = useState(false);
  const [checkingWechat, setCheckingWechat] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);

  const refreshMe = useCallback(async () => {
    const response = await authFetch("/api/me");
    if (!response.ok) return null;
    const user = (await response.json()).user as { name: string; email: string; credits: number; plan: string };
    setMe(user);
    return user;
  }, []);

  useEffect(() => {
    if (!token) return;
    authFetch("/api/me").then(async (r) => { if (!r.ok) return; setMe((await r.json()).user); }).catch(() => {});
    fetch("/api/config").then(async (r) => { if (!r.ok) return; setCfg((await r.json()).llm); }).catch(() => {});
  }, [token]);

  const openRecharge = useCallback(async () => {
    try {
      const res = await authFetch("/api/payment/tiers");
      const data = await res.json();
      setTiers(data.tiers || []);
    } catch { /* ignore */ }
    setWechatOrder(null);
    setWechatPaid(false);
    setRechargeOpen(true);
  }, []);

  // 聊天里的「余额不足 → 去充值」跳转个人中心后自动打开充值弹窗
  useEffect(() => {
    if (!token) return;
    if (!consumeRechargeRequest()) return;
    const timer = window.setTimeout(() => { void openRecharge(); }, 0);
    return () => window.clearTimeout(timer);
  }, [openRecharge, token]);

  const recharge = useCallback(async (amountFen: number) => {
    setRecharging(amountFen);
    try {
      if (paymentProvider === "alipay") {
        const res = await authFetch("/api/payment/alipay/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amount_fen: amountFen }),
        });
        // 响应体可能为空/非 JSON(如网关或框架层 5xx),安全解析后再报错,别让 res.json() 自己炸出天书
        const data = await res.json().catch(() => ({} as { error?: string; pay_url?: string }));
        if (!res.ok) throw new Error(data.error || `下单失败(HTTP ${res.status})`);
        if (data.pay_url) window.location.href = data.pay_url;
        return;
      }

      const res = await authFetch("/api/payment/wxpay/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount_fen: amountFen }),
      });
      const data = await res.json().catch(() => ({} as { error?: string; out_trade_no?: string; code_url?: string; credits?: number }));
      if (!res.ok) throw new Error(data.error || `微信下单失败(HTTP ${res.status})`);
      if (!data.out_trade_no || !data.code_url || typeof data.credits !== "number") {
        throw new Error("微信支付返回的订单信息不完整");
      }
      const qrDataUrl = await QRCode.toDataURL(data.code_url, {
        width: 260,
        margin: 1,
        errorCorrectionLevel: "M",
      });
      setWechatPaid(false);
      setWechatOrder({
        outTradeNo: data.out_trade_no,
        amountFen,
        credits: data.credits,
        qrDataUrl,
      });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "下单失败");
    } finally {
      setRecharging(null);
    }
  }, [paymentProvider]);

  const checkWechatPayment = useCallback(async (showPending = true) => {
    if (!wechatOrder) return;
    setCheckingWechat(true);
    try {
      const res = await authFetch(`/api/payment/wxpay/status?out_trade_no=${encodeURIComponent(wechatOrder.outTradeNo)}`);
      const data = await res.json().catch(() => ({} as { error?: string; status?: string; credits?: number | null }));
      if (!res.ok) throw new Error(data.error || `查询支付状态失败(HTTP ${res.status})`);
      if (data.status === "paid") {
        setWechatPaid(true);
        if (typeof data.credits === "number") {
          setMe((current) => current ? { ...current, credits: data.credits! } : current);
        } else {
          await refreshMe();
        }
        toast.success("微信支付成功，积分已到账");
        return;
      }
      if (showPending) toast.message("微信尚未确认到账", { description: "请完成扫码支付后再查询。" });
    } catch (error) {
      if (showPending) toast.error(error instanceof Error ? error.message : "查询支付状态失败");
    } finally {
      setCheckingWechat(false);
    }
  }, [refreshMe, wechatOrder]);

  useEffect(() => {
    if (!rechargeOpen || !wechatOrder || wechatPaid) return;
    const timer = window.setInterval(() => { void checkWechatPayment(false); }, 2_500);
    return () => window.clearInterval(timer);
  }, [checkWechatPayment, rechargeOpen, wechatOrder, wechatPaid]);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!token) {
    return <AuthPage />;
  }

  return (
    <div className="flex-1 overflow-y-auto moyag-scroll animate-fade-in">
      <div className="max-w-3xl mx-auto px-4 md:px-8 py-8 space-y-6">
        {/* 账户卡 */}
        <div className="rounded-2xl border border-border bg-card p-6 flex items-center gap-4">
          <div className="size-16 rounded-2xl brand-gradient flex items-center justify-center text-white text-2xl font-bold">
            {(me?.name || "M").charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <h1 className="text-xl font-bold">{me?.name || "MOYAG 用户"}</h1>
            <p className="text-sm text-muted-foreground">{me?.email || ""}</p>
          </div>
          <div className="flex flex-col gap-2">
            <Button variant="flat" size="sm" className="gap-1.5" onClick={() => go("pricing")}><Crown className="size-4 text-[#C94E58]" /> 升级方案</Button>
            <Button variant="flat" size="sm" className="gap-1.5" onClick={() => setPwOpen(true)}>
              <KeyRound className="size-4" /> 修改密码
            </Button>
            <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:bg-[#C94E58]/10 dark:hover:bg-[#C94E58]/10 hover:text-[#E87D70] focus-visible:ring-[#C94E58]/30 focus-visible:border-[#C94E58]/60" onClick={logout}>
              <LogOut className="size-4" /> 退出登录
            </Button>
          </div>
        </div>

        {/* 积分卡:顶栏那颗积分块撤下后,余额只在这一处显示,所以放在账户卡正下方、一眼可见。
            兜底读 authUser——上面那次 /api/me 是静默失败且只在 token 变化时重试(第 37 行),
            而 app-shell 的 fetchCurrentUser 早把 credits/plan 落进了 auth store。
            顶栏那颗积分曾经充当这条链路的第二次机会,撤掉之后这里必须自己兜住。 */}
        <CreditsCard
          credits={me?.credits ?? authUser?.credits}
          plan={me?.plan ?? authUser?.plan}
          onRecharge={openRecharge}
        />
        <CreditsWorkspace key={authUser?.id} />

        {/* 管理后台入口:仅平台管理员可见;服务端 requirePlatformAdmin 另有兜底 */}
        {isPlatformAdmin(authUser?.role) && (
          <button
            onClick={() => go("admin")}
            className="w-full rounded-2xl border border-border bg-card p-4 flex items-center gap-3 transition-[border-color,background-color,box-shadow,transform] hover:-translate-y-0.5 hover:shadow-md hover:border-[#C94E58]/50 hover:bg-[#C94E58]/10 text-left"
          >
            <div className="size-10 rounded-xl bg-[#C94E58]/10 flex items-center justify-center">
              <ShieldCheck className="size-5 text-[#C94E58]" />
            </div>
            <div className="flex-1">
              <div className="font-bold text-sm">管理后台</div>
              <div className="text-xs text-muted-foreground">用户管理 · 会员与积分 · 操作审计</div>
            </div>
            <ChevronRight className="size-4 text-muted-foreground" />
          </button>
        )}


        {/* AI 标识设置:画布首次进入弹窗承诺的「后续可修改」入口 */}
        <AiLabelSettingsPanel />

        {/* AI 对你的审美理解:自学习偏好的查看/纠正入口 */}
        <StyleProfilePanel />

        {/* 关于 */}
        <div className="rounded-2xl border border-border bg-card p-6">
          <h2 className="font-bold mb-2">关于 MOYAG</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            MOYAG 是面向中国商家的 AI 品牌与营销设计 Agent，从一句话 brief 自动生成可编辑、可投放、可复用的完整视觉营销资产。
            核心不是「生成图片」，而是「完成设计任务」——主控 Agent 判断意图后调度 PM、文案、行业知识与品牌素材等专家，把一句话补全成可执行方案，
            再按电商分镜技能库产出图片、短视频与口播片，
            按各平台尺寸直接落到画布上，随时可改、可导出。
          </p>
          <div className="flex flex-wrap gap-1.5 mt-3">
            {["小红书", "抖音", "淘宝", "京东", "拼多多", "微信", "美团", "亚马逊", "国际站"].map((p) => (
              <Badge key={p} variant="outline" className="text-[11px]">{p}</Badge>
            ))}
          </div>
        </div>

        {/* 大模型配置(SHOW_LLM_CONFIG_CARD 关着,当前不渲染) */}
        {SHOW_LLM_CONFIG_CARD && (
          <div className="rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center gap-2 mb-4">
              <Settings2 className="size-5 text-primary" />
              <h2 className="font-bold">大模型接口配置</h2>
            </div>
            <div className="space-y-3 text-sm">
              <Row label="配置状态">
                {cfg?.configured ? (
                  <Badge className="gap-1 bg-emerald-500/15 text-emerald-600"><CheckCircle2 className="size-3" /> 已配置自定义接口</Badge>
                ) : (
                  <Badge variant="secondary" className="gap-1"><Cpu className="size-3" /> 使用内置 z-ai SDK（沙箱默认）</Badge>
                )}
              </Row>
              <Row label="API 地址">{cfg?.apiUrl || "未配置（回退内置 SDK）"}</Row>
              <Row label="对话模型">{cfg?.model || "—"}</Row>
              <Row label="图片生成">{cfg?.imageConfigured ? "已配置" : "回退内置"}</Row>
            </div>
            <div className="mt-4 rounded-xl bg-accent/40 p-3 text-xs text-muted-foreground leading-relaxed flex gap-2">
              <FileText className="size-4 shrink-0 mt-0.5 text-primary" />
              <div>
                在 <code className="px-1 py-0.5 rounded bg-background text-foreground">src/config/llm.config.ts</code> 或环境变量
                <code className="px-1 py-0.5 rounded bg-background text-foreground ml-1">LLM_API_URL</code> /
                <code className="px-1 py-0.5 rounded bg-background text-foreground ml-1">LLM_API_TOKEN</code> 中配置任意 OpenAI 兼容的大模型接口，支持 glm / deepseek / qwen / openai 等。修改后重启 dev server 生效。
              </div>
            </div>
          </div>
        )}

        {/* 视频模型接口(自定义 / 私有化通道) */}
        <VideoEndpointPanel />

        {/* Recharge Dialog:卡片风对齐定价页(暖红 #C94E58 描边高亮热门档、大字价格、按钮式去支付)。
            展示元数据按 amount_fen 兜底匹配——后端档位若调整,匹配不上的档只是少了包名/说明,不会渲染坏 */}
        <Dialog
          open={rechargeOpen}
          onOpenChange={(open) => {
            setRechargeOpen(open);
            if (!open) {
              setWechatOrder(null);
              setWechatPaid(false);
            }
          }}
        >
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>{wechatOrder ? "微信扫码支付" : "积分充值"}</DialogTitle>
              <DialogDescription>
                {wechatOrder ? "请使用微信扫一扫完成支付，到账后积分会自动刷新" : "积分可用于图片、视频与 3D 生成，支付完成后即时到账"}
              </DialogDescription>
            </DialogHeader>
            {wechatOrder ? (
              <div className="flex flex-col items-center gap-3 py-2 text-center">
                <div className="rounded-2xl border border-border bg-white p-3 shadow-sm">
                  <Image
                    src={wechatOrder.qrDataUrl}
                    alt="微信支付二维码"
                    width={240}
                    height={240}
                    unoptimized
                  />
                </div>
                <div>
                  <p className="text-2xl font-bold tabular-nums">¥{(wechatOrder.amountFen / 100).toFixed(2)}</p>
                  <p className="mt-1 text-sm font-semibold text-[#C94E58]">到账 {wechatOrder.credits.toLocaleString()} 积分</p>
                </div>
                {wechatPaid ? (
                  <Badge className="gap-1 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="size-3.5" /> 支付成功，积分已到账
                  </Badge>
                ) : (
                  <Button type="button" onClick={() => void checkWechatPayment(true)} disabled={checkingWechat}>
                    {checkingWechat ? <><Loader2 className="mr-1 size-3.5 animate-spin" />查询中</> : "我已完成支付"}
                  </Button>
                )}
                <Button type="button" variant="ghost" size="sm" onClick={() => { setWechatOrder(null); setWechatPaid(false); }}>
                  返回选择其他档位
                </Button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-1 rounded-xl bg-muted/50 p-1">
                  <button
                    type="button"
                    onClick={() => setPaymentProvider("wechat")}
                    className={`h-9 rounded-lg text-sm font-semibold transition-colors ${paymentProvider === "wechat" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    微信支付
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentProvider("alipay")}
                    className={`h-9 rounded-lg text-sm font-semibold transition-colors ${paymentProvider === "alipay" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    支付宝
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
                  {tiers.map((tier) => {
                    const meta = RECHARGE_TIER_META[tier.amount_fen];
                    const busy = recharging === tier.amount_fen;
                    const gone = !!tier.purchased;
                    return (
                  <button
                    key={tier.amount_fen}
                    type="button"
                    disabled={recharging !== null || gone}
                    onClick={() => recharge(tier.amount_fen)}
                    className={`group relative flex flex-col rounded-2xl border bg-card p-4 text-left transition-colors disabled:opacity-60 ${
                      meta?.popular ? "border-2 border-[#C94E58]" : "border-border hover:border-[#C94E58]/50"
                    }`}
                  >
                    {meta?.tag && (
                      <span className="absolute -top-2.5 right-4 rounded-full bg-[#C94E58] px-2 py-0.5 text-[11px] font-semibold text-white">
                        {meta.tag}
                      </span>
                    )}
                    <span className="text-sm font-semibold">{meta?.name ?? tier.label}</span>
                    <span className="mt-2 text-3xl font-bold tabular-nums leading-none">
                      ${tierUsd(tier)}
                    </span>
                    <span className="mt-2 text-sm font-semibold text-[#C94E58]">
                      {tier.credits.toLocaleString()} 积分{meta?.bonus ? ` · 加赠 ${meta.bonus}` : ""}
                    </span>
                    {meta?.desc && <span className="mt-0.5 text-xs text-muted-foreground">{meta.desc}</span>}
                    <span
                      className={`mt-3 inline-flex h-9 items-center justify-center gap-1 rounded-xl text-sm font-semibold transition-colors ${
                        meta?.popular
                          ? "bg-[#C94E58] text-white group-hover:bg-[#E87D70]"
                          : "border border-border text-foreground group-hover:border-[#C94E58]/60 group-hover:text-[#E87D70]"
                      }`}
                    >
                      {gone ? (
                        "已购买 · 限购 1 次"
                      ) : busy ? (
                        <>
                          <Loader2 className="size-3.5 animate-spin" /> {paymentProvider === "wechat" ? "生成二维码中" : "跳转中"}
                        </>
                      ) : (
                        paymentProvider === "wechat" ? "微信支付" : "支付宝支付"
                      )}
                    </span>
                  </button>
                    );
                  })}
                  {tiers.length === 0 && (
                    <p className="py-4 text-center text-sm text-muted-foreground sm:col-span-2">充值档位暂时不可用</p>
                  )}
                </div>
                <p className="text-center text-xs text-muted-foreground">
                  约 10 积分 / 图 · 60 积分 / 视频，费率与会员套餐同基准
                </p>
              </>
            )}
          </DialogContent>
        </Dialog>

        <ChangePasswordDialog open={pwOpen} onClose={() => setPwOpen(false)} />
      </div>
    </div>
  );
}

function ChangePasswordDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-sm">
        {/* 打开即重挂载,表单从初始值开始,不需要 effect 重置 */}
        {open && <ChangePasswordForm onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}

function ChangePasswordForm({ onClose }: { onClose: () => void }) {
  const [oldPw, setOldPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [busy, setBusy] = useState(false);

  const mismatch = confirmPw.length > 0 && newPw !== confirmPw;
  const canSubmit = oldPw.length > 0 && newPw.length >= 6 && newPw === confirmPw && !busy;

  const submit = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ oldPassword: oldPw, newPassword: newPw }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "修改失败");
      toast.success("密码已更新,下次登录请用新密码");
      onClose();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "修改失败");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>修改密码</DialogTitle>
        <DialogDescription>验证旧密码后设置新密码(至少 6 位)</DialogDescription>
      </DialogHeader>
      <div className="space-y-3 pt-1">
        <Input type="password" value={oldPw} onChange={(e) => setOldPw(e.target.value)} placeholder="旧密码" autoComplete="current-password" />
        <Input type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} placeholder="新密码(至少 6 位)" autoComplete="new-password" />
        <Input type="password" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} placeholder="再输一遍新密码" autoComplete="new-password" />
        {mismatch && <p className="text-xs text-destructive">两次输入的新密码不一致</p>}
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>取消</Button>
        <Button onClick={submit} disabled={!canSubmit}>
          {busy ? <Loader2 className="size-4 animate-spin" /> : "确认修改"}
        </Button>
      </DialogFooter>
    </>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-border last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{children}</span>
    </div>
  );
}
