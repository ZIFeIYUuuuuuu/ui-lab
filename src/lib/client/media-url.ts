/**
 * 前端独立模式下,后端返回的私有媒体地址可能已经是线上绝对 URL
 * (例如 https://design.moyag-ai.com/api/asset-files/...)。浏览器直接请求该地址时
 * 不会带上本地登录写入的 Cookie/Bearer,导致图片只显示边框。
 *
 * 这里把“指向同一后端”的绝对媒体地址改写为相对路径,让浏览器走本地 Next 代理,
 * 代理会带上本地会话 Cookie,再转发到线上后端。
 */
export const API_PROXY_TARGET_ORIGIN =
  (process.env.NEXT_PUBLIC_API_PROXY_TARGET || "").trim().replace(/\/+$/, "");

export function normalizeRemoteMediaUrl(value: unknown): string | undefined {
  if (typeof value !== "string" || !value) return undefined;
  if (!API_PROXY_TARGET_ORIGIN) return value;
  if (value.startsWith(API_PROXY_TARGET_ORIGIN)) {
    const rest = value.slice(API_PROXY_TARGET_ORIGIN.length);
    return rest || "/";
  }
  return value;
}
