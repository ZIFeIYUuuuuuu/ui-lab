export interface EmailMessage {
    to: string;
    subject: string;
    html: string;
    text?: string;
}
export interface Mailer {
    readonly name: string;
    sendEmail(msg: EmailMessage): Promise<void>;
}
/** 未配置发信通道时的兜底:不真发,记录最后一封(dev 可读验证码联调),生产下静默。 */
export declare class NoopMailer implements Mailer {
    readonly name = "noop";
    last: EmailMessage | null;
    sendEmail(msg: EmailMessage): Promise<void>;
}
/**
 * 取当前发信器。env 配了 DirectMail(ALIYUN_DM_ACCESS_KEY_ID/SECRET/FROM 齐)→ DirectMailMailer,
 * 否则回退 NoopMailer(dev/未配置)。业务代码只依赖 getMailer(),切换对上层透明。单例缓存。
 */
export declare function getMailer(): Mailer;
/** 测试用:注入/清空发信器单例。 */
export declare function _setMailer(m: Mailer | null): void;
