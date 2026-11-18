import type { EmailMessage, Mailer } from "./index";
/** 阿里云 percentEncode:encodeURIComponent 后再补编码 !'()* ,保留 ~(与 Python quote(safe='') 等价)。 */
export declare function percentEncode(s: string): string;
/** RPC v1 签名(纯函数,便于测试):参数字典序 → 规范化 query → GET&%2F&enc → HMAC-SHA1(secret+"&") → base64。 */
export declare function signRpc(params: Record<string, string>, secret: string): string;
export interface DirectMailConfig {
    accessKeyId: string;
    accessKeySecret: string;
    from: string;
    fromAlias?: string;
    region?: string;
}
/** 从 env 读配置;缺 keyId/secret/from 任一则返回 null(工厂据此回退 Noop)。 */
export declare function directMailConfigFromEnv(env?: Record<string, string | undefined>): DirectMailConfig | null;
/** HTML 片段 → 完整文档。SpamAssassin 对无 <html> 标签的 HTML-only 邮件扣分(HTML_MIME_NO_HTML_TAG)。 */
export declare function ensureHtmlDocument(html: string): string;
/** HTML → 纯文本备选部分(MIME_HTML_ONLY 也是扣分项;验证码邮件纯文本本就该可读)。 */
export declare function htmlToText(html: string): string;
export declare class DirectMailMailer implements Mailer {
    private readonly cfg;
    readonly name = "aliyun-directmail";
    constructor(cfg: DirectMailConfig);
    /** 构造已签名的请求 URL(抽出便于测试;now/nonce 可注入)。 */
    buildRequestUrl(msg: EmailMessage, now: Date, nonce: string): string;
    sendEmail(msg: EmailMessage): Promise<void>;
}
