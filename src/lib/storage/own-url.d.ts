export interface OwnUrlOptions {
    /** 覆盖 uploads 基座(测试用) */
    uploadsDir?: string;
    /**
     * 归属守卫(T8 安全):给出即校验 asset-files 私有段——key 的 owner 段必须 === allowedOwner
     * 或 === "pool"(公开),否则返回 null,防止服务端读盘 sink 被诱导跨租户读他人资产。
     * ⚠️不给出=不校验(向后兼容内部可信调用);用户可控 URL 的消费方**必须**传当前用户归属段。
     */
    allowedOwner?: string;
}
export declare function localPathFromOwnUrl(url: string, opts?: OwnUrlOptions): string | null;
