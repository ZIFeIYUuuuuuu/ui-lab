/**
 * 对话面板的会话级缓存(会话列表 + 历史消息)。
 *
 * 定位:它**不是数据源,是断流时的最后一帧**。服务器返回永远覆盖它;它只负责两件事 ——
 * ① SPA 切页/切画布回来时秒开(内存命中),② F5 刷新后仍有上一帧可显示(sessionStorage,
 * 标签页级、关标签即清,不跨标签泄漏)。取数失败时面板显示它,而不是把用户刚看过的内容
 * 换成一堵失败墙。
 *
 * 任何 storage 异常(配额、隐私模式禁用、坏 JSON)一律静默降级为纯内存 —— 缓存挂了
 * 最多回到"没有缓存"的今天,绝不能反过来把面板炸了。
 */

type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const STORAGE_PREFIX = "moyag.chatPanelCache.v1.";
const DEFAULT_MAX_ENTRIES = 12;
/** 单条目序列化上限:超大会话只进内存不落盘,防 sessionStorage 配额雪崩殃及别的键。 */
const DEFAULT_MAX_ENTRY_JSON = 200_000;

function defaultStorage(): StorageLike | null {
  try {
    if (typeof window === "undefined") return null;
    return window.sessionStorage;
  } catch {
    // 某些隐私模式访问 sessionStorage 本身就抛
    return null;
  }
}

export class SessionLruCache<T> {
  private map = new Map<string, T>();
  /** 落盘豁免名单:进了内存但序列化超限的 key,持久化时跳过 */
  private memoryOnly = new Set<string>();
  private readonly storage: StorageLike | null;
  private readonly storageKey: string;
  private readonly maxEntries: number;
  private readonly maxEntryJson: number;

  constructor(
    namespace: string,
    opts: { storage?: StorageLike | null; maxEntries?: number; maxEntryJson?: number } = {}
  ) {
    this.storage = opts.storage === undefined ? defaultStorage() : opts.storage;
    this.storageKey = STORAGE_PREFIX + namespace;
    this.maxEntries = opts.maxEntries ?? DEFAULT_MAX_ENTRIES;
    this.maxEntryJson = opts.maxEntryJson ?? DEFAULT_MAX_ENTRY_JSON;
    this.hydrate();
  }

  /** 纯查询,不动淘汰序(渲染期会反复调用,不能有副作用)。 */
  get(key: string): T | undefined {
    return this.map.get(key);
  }

  set(key: string, value: T): void {
    // 删了重插 = 按「最近写入」排序;容量按写入序淘汰最旧
    this.map.delete(key);
    this.map.set(key, value);
    this.memoryOnly.delete(key);
    this.trimToCapacity();
    try {
      if (JSON.stringify(value).length > this.maxEntryJson) {
        this.memoryOnly.add(key);
      }
    } catch {
      // 序列化不了的值别落盘(内存里照常可用)
      this.memoryOnly.add(key);
    }
    this.persistAll();
  }

  /** 删除一个条目(内存 + 落盘同步)。删除的对话/画布调这个,别让墓碑在缓存里诈尸。 */
  delete(key: string): void {
    if (!this.map.delete(key)) return;
    this.memoryOnly.delete(key);
    this.persistAll();
  }

  private trimToCapacity(): void {
    while (this.map.size > this.maxEntries) {
      const oldest = this.map.keys().next().value;
      if (oldest === undefined) break;
      this.map.delete(oldest);
      this.memoryOnly.delete(oldest);
    }
  }

  private hydrate(): void {
    if (!this.storage) return;
    try {
      const raw = this.storage.getItem(this.storageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw) as unknown;
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return;
      for (const [k, v] of Object.entries(parsed as Record<string, T>)) {
        this.map.set(k, v);
      }
      // 落盘的那份可能来自更大的 maxEntries 配置:启动时同样裁到容量,丢最旧
      this.trimToCapacity();
    } catch {
      // 坏 JSON / 读失败:当空启动
    }
  }

  private persistAll(): void {
    if (!this.storage) return;
    try {
      const out: Record<string, T> = {};
      for (const [k, v] of this.map) {
        if (!this.memoryOnly.has(k)) out[k] = v;
      }
      this.storage.setItem(this.storageKey, JSON.stringify(out));
    } catch {
      // 配额/序列化失败:内存仍有效,但要把存储里的旧 blob 清掉 ——
      // 否则 F5 后 hydrate 会把一帧不知多旧的内容当「较早加载的记录」复活。宁缺毋旧。
      try {
        this.storage.removeItem(this.storageKey);
      } catch {
        // removeItem 也炸就只能算了:下次 set 还会再试
      }
    }
  }
}
