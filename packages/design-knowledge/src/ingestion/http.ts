const agent = "UI-Lab-Knowledge";
const maxBytes = 12 * 1024 * 1024;
const intervalMs = 350;

type Rule = { allow: boolean; path: string };
type Group = { agents: string[]; rules: Rule[]; signals: string[] };

function parseRobots(text: string) {
  const groups: Group[] = [];
  let group: Group | undefined;
  for (const raw of text.split(/\r?\n/u)) {
    const line = raw.split("#", 1)[0].trim();
    const match = /^(user-agent|allow|disallow|content-signal)\s*:\s*(.*)$/iu.exec(line);
    if (!match) continue;
    const [, directive, value] = match;
    const key = directive.toLowerCase();
    if (key === "user-agent") {
      if (!group || group.rules.length || group.signals.length) {
        group = { agents: [], rules: [], signals: [] };
        groups.push(group);
      }
      group.agents.push(value.toLowerCase());
    } else if (group && key === "content-signal") {
      group.signals.push(...value.toLowerCase().split(",").map((signal) => signal.trim()));
    } else if (group) {
      group.rules.push({ allow: key === "allow", path: value });
    }
  }
  const specific = groups.filter((item) => item.agents.includes(agent.toLowerCase()));
  return specific.length ? specific : groups.filter((item) => item.agents.includes("*"));
}

export function robotsAllows(text: string, url: URL) {
  const groups = parseRobots(text);
  if (groups.some((group) => group.signals.some((signal) => /^search\s*=\s*no$/u.test(signal)))) return false;
  const path = url.pathname + url.search;
  const rules = groups.flatMap((group) => group.rules).filter(({ path: rule }) => {
    if (!rule) return false;
    const anchor = rule.endsWith("$");
    const pattern = (anchor ? rule.slice(0, -1) : rule).split("*")
      .map((segment) => segment.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")).join(".*");
    return new RegExp(`^${pattern}${anchor ? "$" : ""}`, "u").test(path);
  });
  rules.sort((a, b) => b.path.replace(/[*$]/gu, "").length - a.path.replace(/[*$]/gu, "").length || Number(b.allow) - Number(a.allow));
  return rules[0]?.allow ?? true;
}

export function createReader(request: typeof fetch = fetch) {
  const robotCache = new Map<string, Promise<string>>();
  const queues = new Map<string, Promise<unknown>>();

  function schedule<T>(host: string, get: () => Promise<T>) {
    const next = (queues.get(host) ?? Promise.resolve()).then(get);
    queues.set(host, next.catch(() => undefined).then(() => new Promise((resolve) => setTimeout(resolve, intervalMs))));
    return next;
  }

  async function get(url: URL) {
    return schedule(url.host, async () => {
      const response = await request(url, {
        headers: { "user-agent": `${agent}/0.1`, accept: "text/html, text/plain;q=0.9, */*;q=0.1" },
        redirect: "manual", signal: AbortSignal.timeout(20_000),
      });
      try {
        if (!response.ok) return { status: response.status, location: response.headers.get("location"), text: "" };
        if (/\b(?:noindex|none)\b/iu.test(response.headers.get("x-robots-tag") ?? "")) throw new Error("页面禁止索引");
        if (Number(response.headers.get("content-length")) > maxBytes) throw new Error("响应超出 12 MiB");
        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        let total = 0;
        let text = "";
        if (reader) {
          try {
            for (;;) {
              const chunk = await reader.read();
              if (chunk.done) break;
              total += chunk.value.byteLength;
              if (total > maxBytes) throw new Error("响应超出 12 MiB");
              text += decoder.decode(chunk.value, { stream: true });
            }
          } finally {
            await reader.cancel().catch(() => undefined);
            reader.releaseLock();
          }
        }
        return { status: response.status, location: null, text: text + decoder.decode() };
      } finally {
        if (response.body && !response.body.locked) await response.body.cancel().catch(() => undefined);
      }
    });
  }

  async function robots(origin: string) {
    let result = robotCache.get(origin);
    if (!result) {
      result = get(new URL("/robots.txt", origin)).then((response) => {
        if (response.status === 404 || response.status === 410) return "";
        if (response.status !== 200) throw new Error(`robots.txt HTTP ${response.status}`);
        if (/^\s*</u.test(response.text)) throw new Error("robots.txt 格式无效");
        return response.text;
      });
      robotCache.set(origin, result);
    }
    return result;
  }

  return async (input: string, allowedOrigins: string[]): Promise<string> => {
    let url = new URL(input);
    for (let redirects = 0; redirects < 3; redirects++) {
      if (url.protocol !== "https:" || url.username || url.password || !allowedOrigins.includes(url.origin)) {
        throw new Error("链接超出来源允许的访问范围");
      }
      if (!robotsAllows(await robots(url.origin), url)) throw new Error("robots.txt 禁止索引");
      const result = await get(url);
      if (result.status === 200) return result.text;
      if (result.location && [301, 302, 303, 307, 308].includes(result.status)) {
        url = new URL(result.location, url);
        continue;
      }
      throw new Error(`HTTP ${result.status}`);
    }
    throw new Error("重定向次数超限");
  };
}
