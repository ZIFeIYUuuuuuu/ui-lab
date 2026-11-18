/**
 * 灵感库种子数据 — 自旧 Python 栈生产库完整迁移(2026-07-15,98→97 条,剔除 test 行;
 * 2026-07-16 按运营要求下架电影海报类 8 条(legacyId 36-43),余 89 条)。
 * 图片资产已扁平化拷入 vats-uploads 卷(insp-<legacyId>.<ext>),经既有 /api/uploads/[name] 路由服务,
 * 不再依赖旧栈 /static。对应 DB 模型 InspirationItem,自动种子见 /api/inspirations。
 */
export interface InspirationSeed {
    legacyId: number;
    category: string;
    subCategory: string;
    previewUrl: string;
    promptTemplate: string;
    aspectRatio: string | null;
}
export declare const INSPIRATION_SEEDS: InspirationSeed[];
