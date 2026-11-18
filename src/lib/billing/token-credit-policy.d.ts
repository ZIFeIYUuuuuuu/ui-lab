export declare const TOKEN_CREDITS_PER_YUAN = 16;
export declare const TOKEN_OPERATION_LIMITS: {
    readonly canvas_agent: 30;
    readonly cad_agent: 30;
    readonly drawing_recognition: 12;
    readonly revision_prompt: 10;
    readonly project_agent: 30;
    readonly ecommerce_plan: 15;
    readonly video_polish: 10;
    readonly video_expand: 10;
    readonly voice_enroll: 1;
    readonly portrait_check: 1;
};
export declare function tokenCreditBillingEnabled(): boolean;
export declare function hasTokenRate(apiUrl: string, model: string): boolean;
export declare function tokenCostNanos(apiUrl: string, requestedModel: string, responseModel: string, usage: {
    inputTokens: number | null;
    outputTokens: number | null;
    cachedTokens: number | null;
    cacheCreationTokens: number | null;
}): number | null;
export declare function creditsForTokenCost(costNanos: number): number;
