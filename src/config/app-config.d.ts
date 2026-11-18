/**
 * MOYAG 统一配置文件 —— 所有非密钥常量集中在此。
 * ------------------------------------------------------------------
 * 像 .env.example 一样一目了然:改常量只改这一个文件,不用 grep 全仓。
 *
 * 模型名已独立到根目录 models.config.ts(模型过一阵就要更新,放根目录方便查找)。
 * 其他常量(endpoints/timeouts/limits/business/services)几乎不改,留在本文件。
 *
 * 分两类:
 *   1. 纯常量:不读 env,改 = 改代码 + PR + review
 *   2. 默认值:代码里给默认,env 可覆盖
 *      调用方写 process.env.XXX || APP_CONFIG.xxx.xxx
 *
 * 密钥/Token/密码不在本文件,在服务器 .env。
 */
export declare const APP_CONFIG: {
    readonly models: {
        readonly chat: "deepseek-flash";
        readonly chatFallbackDsv: "dsv41";
        readonly chatFallback: "qwen3.7-flash";
        readonly editing: "deepseek-flash";
        readonly llmImage: "cogview-3-flash";
        readonly videoAnalyze: "qwen3-omni-flash";
        readonly evidence: "qwen3-vl-plus";
        readonly candidateRecall: "qwen-plus";
        readonly reranker: "qwen-plus";
        readonly assetVerification: "qwen3.6-plus";
        readonly overview: "qwen3-vl-plus";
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
    };
    readonly endpoints: {
        readonly aiping: "https://aiping.cn/api/v1";
        readonly alimaas: "https://llm-gzzl61dsyhr6a6zs.cn-beijing.maas.aliyuncs.com";
        readonly wanVideo: "https://dashscope.aliyuncs.com";
        readonly dataeyesVideo: "https://platform.dataeyes.ai";
        readonly dataeyesVision: "https://cloud.dataeyes.ai/v1";
        /** DeepSeek dsv 对话端点(dsv4* / dsv41*):Anthropic 兼容,同时提供 OpenAI 兼容 /v1/chat/completions */
        readonly dsv: "http://47.93.249.110:8900/v1";
        readonly bailian: "https://dashscope.aliyuncs.com/compatible-mode/v1";
        readonly aliyunImageSeg: "imageseg.cn-shanghai.aliyuncs.com";
        readonly aliyunImageSegRegion: "cn-shanghai";
    };
    readonly timeouts: {
        readonly visionPerCall: 40000;
        readonly visionTotal: 100000;
        readonly visionBackoff: 400;
        readonly cutout: 30000;
        readonly cutoutCacheTtl: 600000;
        readonly cloudCooldown: 60000;
        readonly render: 120000;
        readonly videoPoll: 15000;
        readonly directmail: 10000;
    };
    readonly limits: {
        readonly model3dImportMaxBytes: 209715200;
        readonly model3dImportDaily: 10;
        readonly model3dImportGlobalDaily: 300;
        readonly model3dGenerateDaily: 3;
        readonly model3dGenerateGlobalDaily: 200;
        readonly cadDaily: 20;
        readonly cadRebuild: 30;
        readonly cadAgentRateLimit: 30;
        readonly drawingRecognizeDaily: 30;
        readonly visionInlineMaxBytes: 20971520;
        readonly maskMaxBytes: 31457280;
        readonly renderBytesPerSec: 1000000;
        readonly semanticJudgeConcurrency: 3;
        readonly cutoutCacheMax: 24;
    };
    readonly business: {
        readonly rmbPerCredit: 0.1;
        readonly model3dImportCost: 0;
        readonly evidenceFps: 4;
        readonly evidenceMaxFrames: 48;
        readonly evidenceLeaseMs: 60000;
        readonly evidenceMaxAttempts: 3;
    };
    readonly services: {
        readonly wsHost: "127.0.0.1";
        readonly wsPort: 3001;
        readonly wsPollMs: 1000;
        readonly heartbeatMs: 15000;
    };
};
