import { type LovartClientOptions } from "./client";
/**
 * 上传字节上限 —— **这是我方的守卫,不是 Lovart 文档给的限额**(其官方文档未公开该值)。
 * 设它是因为个数闸拦不住字节:一张手机原图就能几十 MB,让上游去拒会拿到一个
 * 没有大小信息的 4xx,排查成本高得多。宁可在本地报出确切字节数。
 */
export declare const LOVART_UPLOAD_MAX_BYTES: number;
export declare function uploadFile(opts: LovartClientOptions, data: Uint8Array, filename: string, timeoutMs?: number): Promise<string>;
