/**
 * 资产 key 鉴权 — 纯函数,/api/asset-files/[...key] 的安全核心。
 * 语义对齐 project-access:pool(池/演示)匿名可读;租户资产须 登录+同租户,platform_admin 全放行;
 * 归属不符 403、未登录 401、形态非法 400(由 parseAssetKey null 表达)。
 * key 形态 = t/{tenant}/{category}/{YYYYMM}/{uuid}.{ext}(keyFor 产物,5 段);
 * 段级白名单:首字符必须字母数字(顺手封死 ".."、".oss-pending.jsonl" 等前导点形态),禁反斜杠。
 */
import { isPlatformAdmin } from "@/lib/auth/roles";

export interface AssetKeyInfo {
  key: string;
  tenant: string;
  segments: string[];
}

/** 与 storage.keyFor 产物同构:恰 5 段、根段 t、段级白名单 */
const SEGMENT_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;

export function parseAssetKey(rawSegments: string[]): AssetKeyInfo | null {
  if (rawSegments.length !== 5 || rawSegments[0] !== "t") return null;
  for (const seg of rawSegments) {
    if (!SEGMENT_RE.test(seg) || seg.includes("\\") || seg.includes("..")) return null;
  }
  return { key: rawSegments.join("/"), tenant: rawSegments[1], segments: [...rawSegments] };
}

/**
 * URL(相对或绝对)→ 资产 key 的**唯一**解析口径。
 *
 * 存在的理由是一次实测到的越权:归属守卫按裸串 split 解析、签票方按 `new URL()` 解析,
 * 而 WHATWG 会把 `../` 归一、把 `\` 转成 `/` —— 于是
 * `/api/asset-files/t/pool/…/x.png/../../../../../t/受害者/…/secret.png`
 * 在守卫眼里是"解析不出 key"(跳过检查),在签票方眼里却是受害者的合法 key,
 * 当场签出一张可用的取件票。同一个字符串,两套解析,差集就是攻击面。
 *
 * 所以任何"要对 URL 判归属"和"要对 URL 签票"的地方都必须调本函数,不得自行 regex。
 * 判据是**归一之后**的 pathname —— 那才是资产门 /api/asset-files/[...key] 真正会服务的东西。
 *
 * 返回 isAssetFiles=true 而 info=null,表示"长得像自家私有资产但形态非法":
 * 调用方必须 fail-closed 拒绝,不能当成"不是自家件"放行。
 */
export function assetKeyFromUrl(
  url: string,
  opts: { origin?: string } = {},
): { isAssetFiles: boolean; info: AssetKeyInfo | null; absoluteUrl: string | null } {
  const miss = { isAssetFiles: false, info: null, absoluteUrl: null };
  if (typeof url !== "string" || !url) return miss;
  let target = url;
  if (url.startsWith("/") && !url.startsWith("//")) {
    const origin = (opts.origin || "").trim().replace(/\/+$/, "");
    // 无 origin 仍需判形态(守卫不能因为没配 origin 就放行),用哨兵 base 仅供归一
    target = origin ? `${origin}${url}` : `https://invalid.local${url}`;
  }
  let parsed: URL;
  try {
    parsed = new URL(target);
  } catch {
    return miss;
  }
  const m = /^\/api\/asset-files\/(.+)$/.exec(parsed.pathname);
  if (!m) return { isAssetFiles: false, info: null, absoluteUrl: parsed.toString() };
  // 归一前后必须逐字节一致。合法资产 URL(assetUrl 产物:5 段、段级白名单、逐段 encodeURIComponent)
  // 永远不需要归一;一旦 new URL() 改动了 path,说明输入里带着 `../`、`\`、`.` 段之类的归一素材。
  // 这类输入一律判非法而不是"归一后放行"——归一正是越权的成因(签票方与守卫看到不同的 key)。
  // 钉在解析层而非各调用方:withProviderTicket 有 7 个调用点,不是每个下游都配了归属守卫。
  const rawPath = url.startsWith("/")
    ? url.split(/[?#]/)[0]
    : /^[a-z][a-z0-9+.-]*:\/\/[^/?#]*([^?#]*)/i.exec(url)?.[1] ?? "";
  if (rawPath !== parsed.pathname) return { isAssetFiles: true, info: null, absoluteUrl: parsed.toString() };
  const segments = m[1].split("/").map((s) => {
    try {
      return decodeURIComponent(s);
    } catch {
      return " "; // 解码失败塞非法字符,交白名单毙掉
    }
  });
  return { isAssetFiles: true, info: parseAssetKey(segments), absoluteUrl: parsed.toString() };
}

export type AssetAccessResult = { allow: true } | { allow: false; status: 401 | 403; error: string };

/** 个人项目(无租户非池)资产段前缀:u-{userId},仅属主与 platform_admin 可读 */
const PERSONAL_PREFIX = "u-";

/**
 * 项目 → 资产归属段三态:租户项目=tenantId;池(demo)项目=pool(匿名可读);
 * 个人项目=u-{userId}——⚠️Project.tenantId=null 有两种(池/个人),裸当 pool 会把私产落进匿名可读区。
 */
export function ownerSegment(
  project: { tenantId: string | null; userId: string | null },
  poolUserId: string,
): string {
  if (project.tenantId) return project.tenantId;
  if (project.userId && project.userId !== poolUserId) return `${PERSONAL_PREFIX}${project.userId}`;
  return "pool";
}

export function assetAccess(
  user: { id?: string; role: string; tenantId: string | null } | null,
  tenant: string,
): AssetAccessResult {
  if (tenant === "pool") return { allow: true };
  if (!user) return { allow: false, status: 401, error: "未登录" };
  if (isPlatformAdmin(user.role)) return { allow: true };
  if (tenant.startsWith(PERSONAL_PREFIX)) {
    if (user.id === tenant.slice(PERSONAL_PREFIX.length)) return { allow: true };
    return { allow: false, status: 403, error: "无权访问该资产" };
  }
  if (user.tenantId === tenant) return { allow: true };
  return { allow: false, status: 403, error: "无权访问该资产" };
}
