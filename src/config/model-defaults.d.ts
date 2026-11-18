export declare const MODEL_DEFAULTS: {
    readonly chat: "deepseek-flash";
    readonly chatFallbackDsv: "dsv41";
    readonly chatFallback: "qwen3.7-flash";
    readonly image: {
        readonly t2i: "qwen-image-3.0";
        readonly i2i: "qwen-image-3.0";
        readonly keyframe: "gpt-image-2";
    };
    readonly video: {
        readonly t2v: "doubao-seedance-2-0-260128";
    };
    readonly vision: {
        readonly primary: "qwen3-vl-plus@bailian";
        readonly fallback: readonly ["qwen2.5-vl-72b-instruct", "qwen3-omni-flash@bailian"];
    };
    readonly videoAnalyze: "qwen3-omni-flash";
};
