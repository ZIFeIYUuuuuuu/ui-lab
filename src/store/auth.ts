"use client";
// 只引文案常量(全站唯一文案的单一来源)。**不要**在客户端调 isGenerationFrozen():
// 它读的是服务端 env,在浏览器里恒为 true。冻结状态一律以 /api/me 下发的为准。
import { GENERATION_FROZEN_TEXT } from "@/lib/generation-freeze";
import { create } from "zustand";
import { toast } from "sonner";

interface AuthUser {
  id: string;
  name: string | null;
  email: string;
  avatar: string | null;
  credits: number;
  plan: string;
  role: string;
  tenantId: string | null;
  tenant: { id: string; name: string; slug: string } | null;
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  // 登录门:匿名点「新建项目/新建画布」等创建动作时弹登录(reason=提示语),登录成功回调续做原动作
  loginPromptOpen: boolean;
  loginPromptReason: string;
  pendingAfterLogin: (() => void) | null;
  setAuth: (user: AuthUser, token: string) => void;
  logout: () => void;
  setUser: (user: AuthUser) => void;
  openLoginPrompt: (reason?: string, onSuccess?: () => void) => void;
  closeLoginPrompt: () => void;
}

const TOKEN_KEY = "moyag_token";
const ASSET_COOKIE = "moyag_at";
// 只保存在当前页面内存中，不落 localStorage。用于明确退出后的首次重登：
// 即使服务端登出请求尚未完成/failed，也能用旧 token 的签名证明这是同一浏览器。
let previousSessionToken: string | null = null;

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

/** 登录时用于「同一设备」判定：当前 token 优先，其次保留刚退出会话的 token。 */
export function getLoginPreviousToken(): string | null {
  return getStoredToken() ?? previousSessionToken;
}

/**
 * 资产 cookie 的 Domain 作用域。资产地址恒挂主域(PUBLIC_ASSET_BASE_URL=https://moyaops.xyz),
 * 而站点可从 www / 裸域多入口进(支付宝回调固定回 www.moyaops.xyz)。不带 Domain 的 cookie 是
 * host-only:在 www.moyaops.xyz 登录写的票到不了裸域 moyaops.xyz 的 <img>/<video> 请求 →
 * 401、封面与视频都"加载不出来"。按当前 host 归到已知可注册主域,让票在同站各子域间通用。
 * 未知 host(localhost / 裸 IP / 预览域)不设 Domain、回落 host-only:既不把票泄给外域,
 * 也避免浏览器因非法 Domain 把整条 cookie 丢弃。endsWith 前缀带点(".moyaops.xyz")是刻意的,
 * 用来挡掉 notmoyaops.xyz 这类同尾串冒充。
 */
const ASSET_COOKIE_PARENT_DOMAINS = ["moyaops.xyz", "neuraops.xyz"] as const;

export function assetCookieDomainAttr(hostname: string | null | undefined): string {
  if (!hostname) return "";
  const h = hostname.toLowerCase();
  const parent = ASSET_COOKIE_PARENT_DOMAINS.find((d) => h === d || h.endsWith(`.${d}`));
  return parent ? `; Domain=.${parent}` : "";
}

/**
 * 资产取件 Cookie:<img>/<video> 标签发不了 Bearer,私有资产靠它带票(值=同一枚 jwt)。
 * Path 钉死取件路由、生命周期随登录态;页面加载时也补同步,老会话(改造前登录)不用重登。
 * Domain 放宽到主域,让 www 与裸域(及各子域)之间通用同一枚票(见 assetCookieDomainAttr)。
 * 清票分支同样带 Domain —— 删 cookie 必须 Domain+Path 都对齐才生效。
 */
function syncAssetCookie(token: string | null) {
  if (typeof document === "undefined") return;
  const domain = typeof window !== "undefined" ? assetCookieDomainAttr(window.location?.hostname) : "";
  if (token) {
    const secure = typeof window !== "undefined" && window.location?.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${ASSET_COOKIE}=${encodeURIComponent(token)}; Path=/api/asset-files${domain}; Max-Age=86400; SameSite=Lax${secure}`;
  } else {
    document.cookie = `${ASSET_COOKIE}=; Path=/api/asset-files${domain}; Max-Age=0; SameSite=Lax`;
  }
}

// 已登录的老会话首帧补票(cookie 会话级/被清后自愈)
syncAssetCookie(getStoredToken());

export const useAuth = create<AuthState>((set, get) => ({
  user: null,
  // 从 localStorage 初始化 token:已登录用户首帧即显头像(不闪「登录」),且与 requireLogin(读 localStorage)一致
  token: getStoredToken(),
  loading: true,
  loginPromptOpen: false,
  loginPromptReason: "",
  pendingAfterLogin: null,
  setAuth: (user, token) => {
    previousSessionToken = null;
    localStorage.setItem(TOKEN_KEY, token);
    syncAssetCookie(token);
    // 受邀残留清除(T8 审查):登录/注册成功都清 moyag_invite,防它粘在会话里
    if (typeof window !== "undefined") { sessionStorage.removeItem("moyag_invite"); sessionStorage.removeItem("moyag_credit_code"); }
    // 登录成功:关弹窗并续跑挂起的原动作(如刚才想新建的项目)
    const pending = get().pendingAfterLogin;
    set({ user, token, loading: false, loginPromptOpen: false, loginPromptReason: "", pendingAfterLogin: null });
    if (pending) { try { pending(); } catch { /* 续跑失败静默,用户可再点 */ } }
  },
  logout: () => {
    const token = getStoredToken();
    if (token) {
      previousSessionToken = token;
      // best-effort 通知服务端释放会话,别阻塞本地登出(失败静默)
      fetch("/api/auth/logout", { method: "POST", headers: { Authorization: `Bearer ${token}` } }).catch(() => {});
    }
    localStorage.removeItem(TOKEN_KEY);
    syncAssetCookie(null);
    // ⚠️受邀残留清除(T8 审查·安全 P1):登出必清 moyag_invite——否则老用户会话过期/登出后
    // 自建新号会静默带上残留邀请,进错租户。invite 是"本次点击"属性,不该跨会话粘着。
    if (typeof window !== "undefined") { sessionStorage.removeItem("moyag_invite"); sessionStorage.removeItem("moyag_credit_code"); }
    set({ user: null, token: null, loading: false });
  },
  setUser: (user) => set({ user, loading: false }),
  openLoginPrompt: (reason = "该操作需要先登录", onSuccess) =>
    set({ loginPromptOpen: true, loginPromptReason: reason, pendingAfterLogin: onSuccess ?? null }),
  closeLoginPrompt: () => set({ loginPromptOpen: false, loginPromptReason: "", pendingAfterLogin: null }),
}));

/**
 * 创建类动作的登录门:有真实 token 放行返回 true;匿名则弹登录(带提示+登录后续跑回调)返回 false。
 * 用在「新建项目/新建画布/首页生成」等入口:if (!requireLogin("新建项目需要先登录", retry)) return;
 */
export function requireLogin(reason: string, onSuccess?: () => void): boolean {
  if (getStoredToken()) return true;
  useAuth.getState().openLoginPrompt(reason, onSuccess);
  return false;
}

/** Fetch current user with stored token, or get demo user. */
export async function fetchCurrentUser(): Promise<{ user: AuthUser | null; token?: string; sessionExpired?: boolean }> {
  const token = getStoredToken();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch("/api/me", { headers });
  // 带 token 却 401 = 会话过期(服务端已不再静默降级 demo)。
  // 调用方据此清 token 并显性提示重新登录,而不是揣着过期 token 看匿名视图。
  if (res.status === 401 && token) {
    return { user: null, sessionExpired: true };
  }
  const data = await res.json();
  // 缺省 true:拿不到状态时按冻结处理,与服务端 fail-closed 同向。
  setGenerationFrozen(data.user?.generationFrozen ?? true);
  return { user: data.user, token: token ?? undefined };
}

/** Attach auth header to fetch options */
export function authHeaders(): Record<string, string> {
  const token = getStoredToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/**
 * 生成类端点清单(**体验层**用)。冻结期在前端就短路掉,用户点了不发请求、
 * 直接看到「正在开发中」,而不是等一次往返再看到报错。
 *
 * ⚠️ 这只是体验层。**正确性在服务端三层闸**(路由 / provider 出口 / charge),
 * 这份清单漏了一条,后果也只是用户多等一次往返,而不是真能生成出东西。
 * 也正因如此,这里刻意不去读 process.env —— 冻结状态由 /api/me 在**服务端**算好下发。
 */
const GENERATION_ENDPOINTS: RegExp[] = [
  /^\/api\/canvas\/[^/]+\/generate/,
  /^\/api\/canvas\/[^/]+\/lovart/,
  /^\/api\/video\/generate/,
  /^\/api\/model3d\/(generate|import)/,
  /^\/api\/skills\/[^/]+\/generate/,
  /^\/api\/video\/editing\/.*\/render-jobs/,
  /^\/api\/video\/manual-editor\/(analyze|render)/,
  /^\/api\/cad\/(build|agent)/,
  /^\/api\/cad\/models\/[^/]+\/params/,
];

/**
 * 由 /api/me 下发(服务端算)。**默认 false**,这与服务端的 fail-closed 默认刻意相反。
 *
 * 理由:这一层是纯展示。服务端永远会拦,所以默认 false 的代价只是「/api/me 返回前
 * 点了一下、多走一次往返」,拿到的仍是服务端那句一模一样的文案;而默认 true 的代价是
 * **豁免账号首屏会闪一次假的「正在开发中」**。fail-closed 属于真会花钱的服务端,不属于这里。
 */
let generationFrozen = false;

export function setGenerationFrozen(value: boolean): void {
  generationFrozen = value;
}

export function isGenerationFrozenClient(): boolean {
  return generationFrozen;
}

/** 取 URL 的 path 部分:input 可能是 string / URL / Request 三形态。 */
function pathOf(input: RequestInfo | URL): string {
  if (typeof input === "string") return input;
  if (input instanceof URL) return input.pathname;
  const url = (input as Request).url;
  if (!url) return "";
  try {
    return new URL(url, "http://x").pathname;
  } catch {
    return url;
  }
}

/**
 * 带鉴权的 fetch:自动注入 Bearer(有 token 时)。业务请求逐步改用它,
 * 全局鉴权门(AUTH_GATE_MODE)切 enforce 前必须让业务请求走这里。
 * 401 时清本地 token,交由 AuthGuard 下次挂载跳登录。
 */
export async function authFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  // 冻结拦截:只拦**写**方法。GET 是看列表/看历史 —— 冻的是产出,不是查看。
  const method = (init.method || (input instanceof Request ? input.method : "GET") || "GET").toUpperCase();
  if (generationFrozen && method !== "GET" && GENERATION_ENDPOINTS.some((re) => re.test(pathOf(input)))) {
    // 合成响应:各调用点现有的 `data.error || 兜底文案` 逻辑会把这句**原样显示**;
    // 且因为恒带 error,前端任何地方都不会退化去拼状态码数字。
    return new Response(JSON.stringify({ error: GENERATION_FROZEN_TEXT, code: "generation_frozen" }), {
      status: 503,
      headers: { "Content-Type": "application/json" },
    });
  }
  const token = getStoredToken();
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const res = await fetch(input, { ...init, headers });
  if (res.status === 401) {
    // 会话失效 → 统一入口:识别 code(区分被顶/过期)并按**请求方法**分拣弹登录窗。
    // 只弹"确定需要登录"的场合(被顶下线,或写方法 GET 之外的会话失效);GET 只读
    // (首页/列表冷加载)只静默清 token 不弹窗,避免误打扰。「按方法判断」替代维护
    // 接口白名单——requireAuth 端点一旦命中,写方法直觉就是需要登录的动作。
    let kicked = false;
    let code: string | undefined;
    try {
      const d = await res.clone().json();
      if (d && typeof d === "object" && d.code === "SESSION_KICKED") kicked = true;
      code = d?.code;
    } catch { /* 无 body/非 JSON:按普通过期处理 */ }
    const hadToken = !!token;
    const isWrite = method !== "GET" && method !== "HEAD";
    const authSignal = kicked || code === "SESSION_EXPIRED";
    if (authSignal) {
      if (kicked) toast("您的账号已在其他设备登录，已被退出");
      const st = useAuth.getState();
      if (hadToken || kicked) st.logout(); // 有 token 才需要清;匿名本就无 token
      if (kicked || isWrite) st.openLoginPrompt(
        kicked ? "您的账号已在其他设备登录，已被退出" : "登录已过期，请重新登录"
      );
    } else if (hadToken) {
      // 无已知 code 的 401(兼容旧端点):维持旧行为——只清 token,不弹窗
      useAuth.getState().logout();
    }
  }
  return res;
}
