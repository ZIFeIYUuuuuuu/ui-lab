/**
 * 拉取「调用方给的」远程素材的唯一正确姿势。
 *
 * 裸 `fetch(userUrl)` 在这个应用里就是 SSRF:`fetch` 默认自动跟 302,所以哪怕首跳校验过,
 * 一个公网地址 302 到 `169.254.169.254` / `100.100.100.200`(云元数据)或 `127.0.0.1:5432`
 * (同机生产 PG)就绕过去了。这里沿用 upload-store.persistRemoteImage 已验证的做法:
 * **逐跳校验**,而不是一律不跳——一律不跳会让所有走 CDN 302 的正常供应商全部失败。
 *
 * 另一半同样重要:错误信息**绝不能带上游状态码或底层网络错误**。带了,这个端点就是一台
 * 内网端口扫描器(404 与「连接被拒」之差 = 那个端口开没开)。所有失败一律同一句话。
 */
export const MEDIA_FETCH_BLOCKED = "远程素材地址不可访问";
const MAX_REDIRECT_HOPS = 2;

export async function fetchPublicMedia(
  url: string,
  opts: { timeoutMs?: number; headers?: Record<string, string> } = {},
): Promise<Response> {
  // 校验必须发生在发包之前:先 fetch 再判断的话,内网请求已经打出去了
  if (!isPublicHttpsUrl(url)) throw new Error(MEDIA_FETCH_BLOCKED);

  const signal = () =>
    typeof AbortSignal !== "undefined" && "timeout" in AbortSignal
      ? AbortSignal.timeout(opts.timeoutMs ?? 30_000)
      : undefined;

  let target = url;
  for (let hops = 0; ; hops += 1) {
    let res: Response;
    try {
      res = await fetch(target, { redirect: "manual", signal: signal(), headers: opts.headers });
    } catch {
      throw new Error(MEDIA_FETCH_BLOCKED); // 连接失败必须与 404 无法区分
    }

    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get("location");
      if (!loc || hops >= MAX_REDIRECT_HOPS) throw new Error(MEDIA_FETCH_BLOCKED);
      let next: string;
      try {
        next = new URL(loc, target).toString();
      } catch {
        throw new Error(MEDIA_FETCH_BLOCKED);
      }
      if (!isPublicHttpsUrl(next)) throw new Error(MEDIA_FETCH_BLOCKED); // 跳到内网:停
      target = next;
      continue;
    }

    if (!res.ok) throw new Error(MEDIA_FETCH_BLOCKED); // 不回传上游状态码
    return res;
  }
}

export function isPublicHttpsUrl(value: string | undefined) {
  if (!value) return false;
  try {
    const url = new URL(value);
    // ⚠️尾点必须先去掉:`localhost.` 是合法 FQDN、解析到 127.0.0.1,但 `!== "localhost"` 判不出来。
    // `*.localhost` 同理(RFC 6761 规定必须解析到环回),实测 `foo.localhost`/`a.b.localhost`
    // 在这台机器上都回 ::1。本仓库 video/endpoint-url-guard.ts 的 isLoopbackHost 早就两条都判了,
    // 这里当时抄漏了——同一个判断只许有一套语义。
    const hostname = url.hostname.toLowerCase().replace(/\.$/, "");
    return url.protocol === "https:"
      && !url.username
      && !url.password
      && hostname !== "localhost"
      && !hostname.endsWith(".localhost")
      && !hostname.endsWith(".local")
      && !isPrivateIpAddress(hostname);
  } catch {
    return false;
  }
}

/**
 * host → 点分 IPv4 规范形态(域名/非数字回 null)。
 * 统一处理三件必须一起做的事:去方括号、解 IPv4-mapped/compatible IPv6、归一整数/八进制/十六进制。
 * ⚠️任何"判这个 host 是不是某个内网地址"的代码都必须走这里:
 * 2026-08-03 自定义视频接口的守卫自己写了一份、漏了 mapped 形态,
 * `http://[::ffff:100.100.100.200]`(阿里云元数据)与 `[::ffff:127.0.0.1]`(生产 PG)直接放行,
 * 实测能连通。少解一种形态 = 一个可用的绕过,所以这份解析只许有一处。
 */
export function canonicalIpv4Host(host: string): string | null {
  const value = (host || "").toLowerCase().replace(/^\[|\]$/g, "");
  // IPv4-mapped IPv6:点分(::ffff:a.b.c.d)或十六进制(::ffff:HHHH:HHHH)——new URL 会把
  // mapped 地址序列化成 hex 形态(如 [::ffff:127.0.0.1] → ::ffff:7f00:1),不解 hex 就漏判成公网。
  // ::a.b.c.d(IPv4-compatible,已废弃但仍可被解析)一并收进来,防御性对齐。
  let mapped = value.match(/^::(?:ffff:)?(\d+\.\d+\.\d+\.\d+)$/)?.[1];
  if (!mapped) {
    const hex = value.match(/^::(?:ffff:)?([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
    if (hex) {
      const hi = parseInt(hex[1], 16);
      const lo = parseInt(hex[2], 16);
      mapped = `${(hi >> 8) & 255}.${hi & 255}.${(lo >> 8) & 255}.${lo & 255}`;
    }
  }
  return normalizeNumericIpv4(mapped || value);
}

/** IPv6 环回/唯一本地/链路本地(fe80::/10 = fe80–febf,不止 fe80:)。 */
export function isPrivateIpv6Host(host: string): boolean {
  const value = (host || "").toLowerCase().replace(/^\[|\]$/g, "");
  if (value === "::" || value === "::1" || value === "0:0:0:0:0:0:0:1") return true;
  if (value.startsWith("fc") || value.startsWith("fd")) return true;
  return /^fe[89ab][0-9a-f]:/.test(value);
}

export function isPrivateIpAddress(address: string) {
  const value = address.toLowerCase().replace(/^\[|\]$/g, "");
  if (isPrivateIpv6Host(value)) return true;
  const canonical = canonicalIpv4Host(value);
  if (!canonical) return false;
  const octets = canonical.split(".").map(Number);
  return octets[0] === 0
    || octets[0] === 10
    || octets[0] === 127
    // 100.64.0.0/10 运营商级 NAT——含阿里云 ECS 元数据 100.100.100.200(本项目就跑在阿里云,必拦)
    || (octets[0] === 100 && octets[1] >= 64 && octets[1] <= 127)
    || (octets[0] === 169 && octets[1] === 254)
    || (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31)
    || (octets[0] === 192 && octets[1] === 168);
}

// WHATWG URL 的 IPv4 语义:host 为 1-4 个点分段(容忍单个尾点),每段可为十进制、
// 0x 十六进制(空数字串=0)或 0 前缀八进制,末段承载剩余字节——浏览器与 new URL 都把
// http://2130706433/、0x7f000001、0177.0.0.1 归一成 127.0.0.1。本函数被裸调(DNS 结果、
// 手工解析的 host)时必须同样归一,否则整数形态的环回/内网地址会漏判成公网;
// 且 Number() 会把 "0177" 读成十进制 177,段级八进制不归一还会算出错误地址。
// 非数字形态(域名)返回 null,交调用方按域名处理。
// 自定义视频接口的地址守卫(endpoint-url-guard)复用同一份归一:那边要放行局域网、
// 只拦环回/元数据,判定同样躲不开整数形态,各写一份必然分叉出绕过面。
export function normalizeNumericIpv4(host: string): string | null {
  const trimmed = host.endsWith(".") ? host.slice(0, -1) : host;
  if (!trimmed) return null;
  const parts = trimmed.split(".");
  if (parts.length > 4) return null;
  const nums: number[] = [];
  for (const part of parts) {
    let digits = part;
    let radix = 10;
    if (/^0x/i.test(part)) {
      radix = 16;
      digits = part.slice(2);
      if (digits === "") {
        nums.push(0);
        continue;
      }
      if (!/^[0-9a-f]+$/i.test(digits)) return null;
    } else if (part.length > 1 && part.startsWith("0")) {
      radix = 8;
      if (!/^[0-7]+$/.test(part)) return null;
    } else if (!/^[0-9]+$/.test(part)) {
      return null;
    }
    const num = parseInt(digits, radix);
    if (!Number.isSafeInteger(num)) return null;
    nums.push(num);
  }
  const last = nums[nums.length - 1];
  if (last >= 256 ** (5 - nums.length)) return null;
  if (nums.slice(0, -1).some((num) => num > 255)) return null;
  let value = last;
  for (let i = 0; i < nums.length - 1; i += 1) value += nums[i] * 256 ** (3 - i);
  return `${(value >>> 24) & 255}.${(value >>> 16) & 255}.${(value >>> 8) & 255}.${value & 255}`;
}
