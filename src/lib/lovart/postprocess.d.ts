/** 每通道 >= 此值才算"近白",可被泛洪染成 255 */
export declare const DEFAULT_NEAR_WHITE = 250;
export interface WhitenOptions {
    nearWhite?: number;
}
export interface WhitenResult {
    data: Buffer;
    width: number;
    height: number;
    /** 实际被改动的像素数。0 表示无事可做(已经纯白,或压根没有近白背景) */
    paintedPixels: number;
}
export declare function whitenBackground(input: Buffer, opts?: WhitenOptions): Promise<WhitenResult>;
