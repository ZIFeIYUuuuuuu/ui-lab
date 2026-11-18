/**
 * Look 的类型与分类顺序 —— **零依赖**,故客户端可安全引入。
 * 单独成文件是为了给浏览器一条不经过 brand-context 的入口:
 * 那边挂着词典与整段 prompt 文案,没有任何理由发到客户端。
 */

/** 展示顺序即此数组顺序:白底→场景→特写→平铺→人物→氛围,由"离商品最近"到"离氛围最近"。 */
export const LOOK_CATEGORIES = ["白底商品", "场景生活", "质感特写", "平铺构图", "人物上身", "氛围光影"] as const;

export type LookCategory = (typeof LOOK_CATEGORIES)[number];

export interface Look {
  /** 稳定 slug,落进资产元数据用它,不用 name(名字会改) */
  id: string;
  /** 中文展示名 */
  name: string;
  category: LookCategory;
  /** 中文风格词,经词典解析成英文渲染提示 */
  terms: string[];
  /** 该风格明确要避免的东西(中文) */
  avoid?: string[];
}
