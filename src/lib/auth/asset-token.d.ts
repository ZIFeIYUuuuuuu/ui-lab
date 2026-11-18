/** 签发:token = "{过期epoch秒}.{mac32}" */
export declare function signAssetToken(key: string, expEpochSec: number, secret?: Buffer): string;
/** 校验:格式 → 未过期 → 恒时比对;任何一步不满足即 false */
export declare function verifyAssetToken(key: string, token: string, nowEpochSec?: number, secret?: Buffer): boolean;
