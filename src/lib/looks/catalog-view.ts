import { SEED_LOOKS } from "./seed";
import { LOOK_CATEGORIES, type Look, type LookCategory } from "./types";

/**
 * Look 目录的**数据层** —— 只依赖 seed 与 types,客户端可安全引入。
 * 解析层(词典 / CN→EN / 优先级合成)在 catalog.ts,那条路要 brand-context,只在服务端用。
 * 拆开是为了让选择 UI 拿得到目录,而不把词典和 prompt 文案一起打进浏览器包。
 */

let REGISTRY: Map<string, Look> | null = null;

function registry(): Map<string, Look> {
  if (!REGISTRY) REGISTRY = new Map(SEED_LOOKS.map((l) => [l.id, l]));
  return REGISTRY;
}

/** 目录是进程级共享单例;发出去的必须是副本,否则任一调用方 push 一下就污染后续所有请求 */
function clone(look: Look): Look {
  return { ...look, terms: [...look.terms], ...(look.avoid ? { avoid: [...look.avoid] } : {}) };
}

export function findLook(id: string | null | undefined): Look | null {
  if (!id) return null;
  const hit = registry().get(id.trim());
  return hit ? clone(hit) : null;
}

export function allLooks(): Look[] {
  return [...registry().values()].map(clone);
}

export function looksByCategory(category: LookCategory): Look[] {
  return allLooks().filter((l) => l.category === category);
}

export interface LookGroup {
  category: LookCategory;
  looks: Look[];
}

/**
 * 按 LOOK_CATEGORIES 的固定顺序分组,空分类**不出现**。
 * 顺序写死不排序:分类是有意义的排列(离商品最近 → 离氛围最近),
 * 按字母或按数量排都会把这个含义洗掉。
 */
export function groupedLooks(): LookGroup[] {
  const all = allLooks();
  const groups: LookGroup[] = [];
  for (const category of LOOK_CATEGORIES) {
    const looks = all.filter((l) => l.category === category);
    if (looks.length > 0) groups.push({ category, looks });
  }
  return groups;
}
