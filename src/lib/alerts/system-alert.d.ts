import type { Mailer } from "@/lib/mailer";
export interface ProviderAccountAlert {
    code: string;
    context: string;
    raw: string;
}
export type ProviderAlertResult = {
    ok: true;
} | {
    ok: false;
    reason: "not_production" | "no_recipient" | "throttled" | "mailer_unconfigured" | "send_failed";
};
export declare function notifyProviderAccountIssue(input: ProviderAccountAlert, deps?: {
    env?: Record<string, string | undefined>;
    mailer?: Mailer;
    now?: number;
}): Promise<ProviderAlertResult>;
/** 测试用:清空冷却窗口,避免单测之间互相抑制。 */
export declare function _resetSystemAlertCooldown(): void;
