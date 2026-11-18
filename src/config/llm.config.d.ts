export interface LlmConfig {
    /** OpenAI 兼容的 Chat Completions 基礎地址，例如 https://api.example.com/v1 */
    apiUrl: string;
    /** API Token / Key */
    apiToken: string;
    /** 默认对话模型 */
    model: string;
    /** 图片生成基础地址（OpenAI 兼容 /v1/images/generations），留空回退 z-ai SDK */
    imageUrl: string;
    /** 图片生成模型 */
    imageModel: string;
}
/** 对话通道:模型名 → 端点 + 密钥。 */
export interface ChatChannel {
    /** 规则名(排障/日志用) */
    label: string;
    apiUrl: string;
    apiToken: string;
    /** true = 模型名点名的专用通道;false = 旧 LLM_API_URL/LLM_API_TOKEN 通道(缺省行为)。 */
    named: boolean;
}
/** 模型名 → 对话通道;未命中 = 现有 LLM_API_URL/LLM_API_TOKEN 通道(行为与改造前一致)。 */
export declare function resolveChatChannel(model: string): ChatChannel;
/**
 * 旧 LLM 通道(LLM_API_URL / LLM_API_TOKEN)的原始取值。
 * ⚠️ 给"按旧约定回落"的**旁路**用(出图/视觉候选链的兜底):chat 通道切到内网 dsv 之后,
 *    这些旁路不该顺手把 dsv 的 host 与 key 拿去打别的网关(那是拿 A 家的钥匙开 B 家的门)。
 */
/** 从 URL 取主机名(小写);解析失败返回空串。 */
export declare function hostnameOf(value: string | undefined): string;
/**
 * 代码里**声明过**的对话通道主机(来自 app-config.endpoints,不读 env)。
 * 用途:剪辑中心给子进程放行供应方端点时,代码声明过的端点天然可信;用 env 临时改指到
 * 别的主机时,必须另行显式登记(见 .env.example 的 AUTOCUT_AGENT_APPROVED_PROVIDER_HOSTS)。
 */
export declare function declaredChatChannelHosts(): string[];
export declare function getLegacyLlmEndpoint(): {
    apiUrl: string;
    apiToken: string;
};
/** 一次对话请求的目标 = 模型 + 它该走的端点/密钥。 */
export interface ChatTarget {
    model: string;
    apiUrl: string;
    apiToken: string;
    /** 排障用通道名(日志里点名"切到了谁") */
    label: string;
}
/**
 * 对话请求的候选目标:主通道在前,备用通道(配好才追加)其后。
 * 备用与主通道完全相同(同模型同端点)时不追加——那只会原地重试一遍。
 * 未配备用时返回单元素数组 = 调用方行为与改造前一字不差。
 */
export declare function resolveChatTargets(primaryModel?: string): ChatTarget[];
export declare function getLlmConfig(): LlmConfig;
/** 取对话模型名,缺了就当场报错。
 *
 * 改成代码常量后 model 不会为空,但保留此函数作为防御性检查:
 * 万一未来有人改 getLlmConfig 忘了带 model,这里能拦住。 */
export declare function requireLlmModel(model: string): string;
/** 是否配置了自定义大模型接口。
 * 只判地址和令牌,**不判模型名**:llm.ts 拿它当"走自建端点还是回落 z-ai"的路由开关,
 * 把模型名塞进来会让"漏配 LLM_MODEL"转投 z-ai,报出一句指向错方向的"z-ai 配置缺失"。
 * 模型名缺失由真正要用它的地方(上面的 requireLlmModel)当场点名,别在路由谓词里混语义。 */
export declare function isLlmConfigured(): boolean;
export interface VideoAnalyzeConfig {
    /** OpenAI 兼容基础地址（如 https://dashscope.aliyuncs.com/compatible-mode/v1） */
    apiUrl: string;
    apiToken: string;
    /** 支持视频输入的多模态模型 */
    model: string;
}
export declare function getVideoAnalyzeConfig(): VideoAnalyzeConfig;
/** 三样缺一不可。这里与 isLlmConfigured 不同、可以判模型名:
 * 它唯一的消费方是 analyze-reference 路由的抛错门(未配置就明确报错,没有回落分支),
 * 加上模型名只会让"漏配"更早、更准地报出来,不会改变任何路由走向。 */
export declare function isVideoAnalyzeConfigured(): boolean;
