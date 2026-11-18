"use client";
import { useEffect, useState } from "react";
import { useAuth, getLoginPreviousToken } from "@/store/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Loader2, Mail, Lock, User, KeyRound, Eye, EyeOff, Smartphone, AlertCircle, Ticket,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { isEnterKey } from "@/lib/ime-composition";

interface Props {
  onSuccess?: () => void;
  reason?: string;
}

/** 带前置图标的输入行 */
function Field({ icon: Icon, className, ...props }: { icon: LucideIcon } & React.ComponentProps<typeof Input>) {
  return (
    <div className="relative">
      <Icon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <Input className={cn("pl-9", className)} {...props} />
    </div>
  );
}

/** 登录/注册表单本体(无外壳):全屏 AuthPage 与登录弹窗 LoginModal 共用 */
export function AuthForm({ onSuccess, reason }: Props) {
  const setAuth = useAuth((s) => s.setAuth);
  const [mode, setMode] = useState<"login" | "register" | "reset">("login");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [creditCode, setCreditCode] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [sending, setSending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(""); // 非错误提示(如重置成功后的引导)
  const [forcePrompt, setForcePrompt] = useState(false); // 顶号确认:后端 409 占用时亮出「强制登录」
  const isRegister = mode === "register";
  const isReset = mode === "reset";

  const switchMode = (m: "login" | "register" | "reset") => { setMode(m); setError(""); setNotice(""); setForcePrompt(false); setCode(""); setPassword(""); };

  // 发送验证码后的 60s 冷却倒计时(与后端同邮箱 1/60s 限流对齐)
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  // 积分邀请码:URL ?ic= 或 sessionStorage(app-shell 最早捕获,防 query 被地址栏同步清掉)→ 自动进注册态并预填。
  // (邀请链接免验证码通道已退役:所有注册一律走邮箱验证,发积分只走积分邀请码。)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const ic = new URLSearchParams(window.location.search).get("ic") || sessionStorage.getItem("moyag_credit_code");
    if (ic) { setCreditCode(ic.trim()); setMode("register"); }
  }, []);

  const sendCode = async () => {
    setError("");
    if (!email.trim()) { setError("请先输入邮箱"); return; }
    setSending(true);
    try {
      const res = await fetch(isReset ? "/api/auth/reset-password/send-code" : "/api/auth/send-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "验证码发送失败");
      setCooldown(60);
    } catch (e) {
      setError(e instanceof Error ? e.message : "验证码发送失败");
    } finally {
      setSending(false);
    }
  };

  // 登录 POST(普通与强制顶号共用);force=true 让后端跳过占用确认、直接 CAS 认领顶掉旧会话
  const postLogin = (force: boolean) =>
    fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier: email || phone, password, previousToken: getLoginPreviousToken() || undefined, force: force || undefined }),
    });

  const handleSubmit = async () => {
    if (loading) return; // 防重入:长按 Enter 连发会让第二发撞上已消费的验证码
    setError("");
    setNotice("");
    setLoading(true);
    try {
      if (isReset) {
        if (!email.trim()) { setError("请输入邮箱"); setLoading(false); return; }
        if (!code.trim()) { setError("请输入邮箱验证码"); setLoading(false); return; }
        if (password.length < 6) { setError("密码至少 6 位"); setLoading(false); return; }

        const res = await fetch("/api/auth/reset-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), code: code.trim(), newPassword: password }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "重置失败");
        // 成功:回登录态,邮箱留着、密码清空让用户重输,给出明确引导
        setMode("login");
        setCode("");
        setPassword("");
        setNotice("密码已重置,请用新密码登录");
        setLoading(false);
        return;
      }
      if (isRegister) {
        if (!name.trim()) { setError("请输入名称"); setLoading(false); return; }
        if (!email.trim()) { setError("请输入邮箱"); setLoading(false); return; }
        if (!code.trim()) { setError("请输入邮箱验证码"); setLoading(false); return; }
        if (password.length < 6) { setError("密码至少 6 位"); setLoading(false); return; }

        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email || undefined, phone: phone || undefined, password, name, code: code.trim(), credit_code: creditCode || undefined }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "注册失败");
        if (typeof window !== "undefined") { sessionStorage.removeItem("moyag_invite"); sessionStorage.removeItem("moyag_credit_code"); } // 用掉即清,避免下次注册误带(moyag_invite 是旧通道存量残留)
        setAuth(data.user, data.token);
      } else {
        const identifier = email || phone;
        if (!identifier.trim()) { setError("请输入邮箱或手机号"); setLoading(false); return; }
        if (!password) { setError("请输入密码"); setLoading(false); return; }

        const res = await postLogin(false);
        const data = await res.json();
        // 顶号确认:账号已在别处登录 → 不直接失败,亮出「强制登录」让用户确认后踢掉对方
        if (res.status === 409 && data.code === "SESSION_OCCUPIED") {
          setForcePrompt(true);
          setError(data.error || "该账号已在其他设备登录");
          setLoading(false);
          return;
        }
        if (!res.ok) throw new Error(data.error || "登录失败");
        setForcePrompt(false);
        setAuth(data.user, data.token);
      }
      onSuccess?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : "操作失败");
    } finally {
      setLoading(false);
    }
  };

  // 确认式顶号:用户点「强制登录」→ 带 force 重登,踢掉对方设备
  const handleForceLogin = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await postLogin(true);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "登录失败");
      setForcePrompt(false);
      setAuth(data.user, data.token);
      onSuccess?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : "登录失败");
    } finally {
      setLoading(false);
    }
  };

  const onEnter = (e: React.KeyboardEvent) => { if (isEnterKey(e)) handleSubmit(); };

  return (
    <div className="space-y-5">
      {/* 品牌头部 */}
      <div className="space-y-1.5 text-center">
        {/* MOYAG 品牌标识(与顶栏一致:mg 徽标 + 字标) */}
        <div className="flex items-center justify-center gap-2.5 pb-0.5">
          <span className="apple-nav-mark" aria-hidden="true">
            <img src="/brand/moyag-mark.webp" alt="" className="apple-nav-mark-image" />
          </span>
          <span className="flex flex-col items-start leading-none">
            <span className="text-xl font-black tracking-normal text-foreground dark:text-white">MOYAG</span>
            <span className="text-[10px] font-semibold tracking-[0.22em] text-foreground/50 dark:text-white/48">AGENT CANVAS</span>
          </span>
        </div>
        <h2 className="text-lg font-semibold tracking-tight">
          {isRegister ? "创建 MOYAG 账号" : isReset ? "重置密码" : "欢迎回来"}
        </h2>
        <p className="text-sm text-muted-foreground">
          {isRegister ? "邮箱验证后即可开始创作" : isReset ? "验证邮箱后设置新密码" : reason || "登录你的 MOYAG 工作台"}
        </p>
      </div>

      {/* 积分邀请码提示(car1):仅注册态且带码时显示 */}
      {isRegister && creditCode && (
        <div className="flex items-center gap-2 rounded-md bg-primary/10 px-3 py-2 text-sm text-primary">
          <Ticket className="h-4 w-4 shrink-0" />
          <span>你正使用积分邀请码注册,完成后积分将自动到账</span>
        </div>
      )}

      {/* 登录 / 注册 分段切换(重置态隐藏,走「返回登录」) */}
      {!isReset && (
      <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
        {(["login", "register"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => switchMode(m)}
            className={cn(
              "rounded-md py-1.5 text-sm font-medium transition-colors",
              mode === m ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {m === "login" ? "登录" : "注册"}
          </button>
        ))}
      </div>
      )}

      {/* 表单字段 */}
      <div className="space-y-3">
        {isRegister && (
          <Field icon={User} placeholder="名称或团队名称" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={onEnter} />
        )}
        {isRegister && (
          <Field icon={Ticket} placeholder="积分邀请码(选填)" value={creditCode} onChange={(e) => setCreditCode(e.target.value)} onKeyDown={onEnter} />
        )}
        <Field icon={Mail} type="email" placeholder="邮箱 you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} onKeyDown={onEnter} />
        {(isRegister || isReset) && (
          <div className="flex gap-2">
            <Field icon={KeyRound} className="flex-1" placeholder="6 位邮箱验证码" value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={onEnter} />
            <Button
              type="button"
              variant="outline"
              className="shrink-0 whitespace-nowrap tabular-nums"
              onClick={sendCode}
              disabled={sending || cooldown > 0}
            >
              {cooldown > 0 ? `${cooldown}s 后重发` : sending ? "发送中…" : "发送验证码"}
            </Button>
          </div>
        )}
        {isRegister && (
          <Field icon={Smartphone} type="tel" placeholder="手机号(选填)" value={phone} onChange={(e) => setPhone(e.target.value)} onKeyDown={onEnter} />
        )}
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type={showPw ? "text" : "password"}
            className="px-9"
            placeholder={isRegister ? "设置密码(至少 6 位)" : isReset ? "设置新密码(至少 6 位)" : "密码"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={onEnter}
          />
          <button
            type="button"
            onClick={() => setShowPw((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
            aria-label={showPw ? "隐藏密码" : "显示密码"}
          >
            {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {mode === "login" && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => switchMode("reset")}
              className="text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              忘记密码？
            </button>
          </div>
        )}
      </div>

      {notice && (
        <div className="rounded-md bg-primary/10 px-3 py-2 text-sm text-primary">{notice}</div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {forcePrompt && mode === "login" && (
        <Button
          type="button"
          variant="destructive"
          className="h-10 w-full text-sm font-medium"
          onClick={handleForceLogin}
          disabled={loading}
        >
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          强制登录（对方设备将被下线）
        </Button>
      )}

      <Button className="h-10 w-full text-sm font-medium" onClick={handleSubmit} disabled={loading}>
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {isRegister ? "创建账号并进入" : isReset ? "重置密码" : "登录"}
      </Button>

      {isReset ? (
        <button
          type="button"
          onClick={() => switchMode("login")}
          className="block w-full text-center text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          返回登录
        </button>
      ) : (
        <p className="text-center text-xs text-muted-foreground">
          {isRegister
            ? "注册将为你创建一个专属工作空间"
            : "还没有账号？点上方「注册」即可创建"}
        </p>
      )}
    </div>
  );
}

/** 全屏登录页(AuthGuard 用) */
export function AuthPage({ onSuccess }: Props) {
  return (
    <div className="glass-stage flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardContent className="pt-6">
          <AuthForm onSuccess={onSuccess} />
        </CardContent>
      </Card>
    </div>
  );
}
