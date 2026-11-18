export type TokenChargeGroup = {
    id: string;
    costNanos: number;
};
export declare function withAccountModelUsage<T>(userId: string | undefined, operation: string, run: () => T, chargeGroup?: TokenChargeGroup): T;
/** Records non-token usage verified by the provider adapter in a billable operation. */
export declare function recordMeasuredModelCostMicros(operation: string, costMicros: number): void;
export declare function hasAccountModelUsage(): boolean;
export declare function rejectsStreamUsageOption(status: number, body: string): boolean;
export declare function normalizeTokenUsage(value: unknown): {
    inputTokens: number | null;
    outputTokens: number | null;
    totalTokens: number | null;
    cachedTokens: number | null;
    thinkingTokens: number | null;
};
export declare function recordAccountModelUsage(model: string | undefined, value: unknown, options?: {
    operation?: string;
    taskKey?: string;
    billingEndpoint?: string;
}): Promise<void>;
