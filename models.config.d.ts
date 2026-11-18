/**
 * 模型配置 —— 模型过一阵就要更新,独立放根目录方便查找。
 * 改完 git commit + PR + review 即可生效。
 *
 * ⭐ 本文件是**唯一的模型开关**:改这里的名字就换模型/换通道,不用改别的代码、也不用改测试
 *    (测试验的是"配置能贯通到消费点",不验具体模型名)。
 *
 * 通道按**模型名**分派(生图:image-provider.ts 的 IMAGE_CHANNEL_RULES;
 * 生视频:video-provider.ts 的 platformForModel + kling/vidu 前缀):
 *   图像 · `qwen-image*`            → 阿里云百炼 千问图像(DashScope 原生协议;需 BAILIAN_API_KEY)
 *   图像 · `mige-*`                 → Mige 自营通道
 *   图像 · 其它(gemini- gpt-image- ByteDance-Seedream- flux- 等前缀)→ DataEyes 出图通道
 *   对话 · `dsv*`(如 dsv41)        → 内网 DeepSeek 端点(app-config endpoints.dsv;密钥 DSV_API_TOKEN)
 *   对话 · 其它(qwen3.7-plus 等)   → LLM_API_URL + LLM_API_TOKEN 通道
 *   对话备用 · `chatFallbackDsv` → 自有 DSV 通道；`chatFallback` → 百炼通道
 *   视频 · `wan<数字>*`(如 wan3.0-video)→ 直连百炼(DashScope 原生;密钥 WAN_VIDEO_API_KEY 或 BAILIAN_API_KEY)
 *   视频 · `kling-v*`               → 可灵直连      · 视频 · `kling/…` `vidu/…` `MiniMax/…` → 阿里云百炼 MaaS
 *   视频 · 其它                     → DataEyes 视频网关/kling 直连(seedance/vidu/grok/hailuo…)
 *
 * ⚠️ 换成**别的通道**的模型 id(例如把 image.t2i 写成 qwen-image-3.0)时通道会自动跟着换,
 *    但对应 key 必须在服务器 .env 里,否则该请求明确失败——不会静默换个模型糊弄过去。
 * ⚠️ 模型 id 必须是上游在册的名字(清单可用 scripts/audit-model-availability.mjs 真机核对)。
 *
 * 其他非密钥常量(endpoints/timeouts/limits/business/services)
 * 仍在 src/config/app-config.ts,因为几乎不改。
 */
export declare const MODELS: {
    /** 对话主脑 + 子 Agent(无限画布 agent / 视频剪辑 agent / 3D(CAD)入口 agent 全部读这一个值) */
    readonly chat: "deepseek-flash";
    /** 官方通道不可用且未输出正文时，先试自有 DSV，再试百炼。 */
    readonly chatFallbackDsv: "dsv41";
    readonly chatFallback: "qwen3.7-flash";
    /** 官方剪辑模型，与主脑主通道独立。 */
    readonly editing: "deepseek-flash";
    /** LLM 通道自带的图片生成(非画布出图) */
    readonly llmImage: "cogview-3-flash";
    /** 视频内容分析(参考视频拆解) */
    readonly videoAnalyze: "qwen3-omni-flash";
    /** 证据提取 */
    readonly evidence: "qwen3-vl-plus";
    /** 候选召回 */
    readonly candidateRecall: "qwen-plus";
    /** 语义重排序 */
    readonly reranker: "qwen-plus";
    /** 资产校验 */
    readonly assetVerification: "qwen3.6-plus";
    /** 视觉清单概览 */
    readonly overview: "qwen3-vl-plus";
    readonly image: {
        /** 文生图默认(百炼千问图像,见 image-provider.ts 的 QwenImageProvider) */
        readonly t2i: "qwen-image-3.0";
        /** 图生图默认(3.0 系列支持 1-3 张参考图) */
        readonly i2i: "qwen-image-3.0";
        /** 视频定帧用图(文字渲染最稳;不随生图默认切千问) */
        readonly keyframe: "gpt-image-2";
    };
    readonly video: {
        /** 文生/图生视频默认(Seedance 2.0,DataEyes 通道;带原生音频) */
        readonly t2v: "doubao-seedance-2-0-260128";
    };
    readonly vision: {
        /** 主模型 */
        readonly primary: "qwen3-vl-plus@bailian";
        /** 备用名单(跨厂冗余) */
        readonly fallback: readonly ["qwen2.5-vl-72b-instruct", "qwen3-omni-flash@bailian"];
    };
};
