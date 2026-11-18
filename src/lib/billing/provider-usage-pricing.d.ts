export declare function asUsageRecord(value: unknown): Record<string, unknown> | undefined;
export declare function providerQuantity(value: unknown): number | null;
export declare function isBeijingBailian(url: string): boolean;
export declare function creditsForCostMicros(costMicros: number): number;
export declare function qwenImageCostMicros(model: string, usage: unknown): number | null;
export declare function tripoCostMicros(model: string, usage: unknown): number | null;
export declare function wanRateMicros(model: string, resolution: "480P" | "720P" | "1080P"): 600000 | 300000 | 1200000 | 450000 | 900000 | 1800000 | null;
export type VideoUsageQuote = {
    vendor: "wan-direct" | "alimaas" | "seedance";
    unit: "seconds" | "completion_tokens";
    rateMicros: number;
    maxUnits: number;
};
export declare function videoQuoteCostMicros(quote: VideoUsageQuote, units: number): number;
export declare function actualVideoCostMicros(quote: VideoUsageQuote, response: unknown): number | null;
/** The rate and provider-side usage ceiling are specific to the project's DataEyes contract. */
export declare function seedanceQuote(model: string, withReferenceVideo: boolean, resolution?: "720p" | "1080p"): VideoUsageQuote | null;
/** Private image tariffs map non-overlapping supplier usage counters to contract rates. */
export declare function contractImageBilling(endpoint: string, requestedModel: string, response: unknown): {
    costMicros: number | null;
} | undefined;
