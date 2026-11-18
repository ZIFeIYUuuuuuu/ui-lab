/**
 * Chat Brain — OpenAI-compatible function/tool calling.
 * Ported from Python conversation/brain.py.
 */
import type { ChatMessage } from "./chat-tools";
export interface ToolDefinition {
    name: string;
    description: string;
    parameters: {
        type: "object";
        properties: Record<string, {
            type: string;
            description: string;
            enum?: string[];
            items?: unknown;
            properties?: unknown;
            required?: string[];
        }>;
        required?: string[];
    };
}
export interface ToolCallResult {
    id: string;
    name: string;
    arguments: Record<string, unknown>;
}
/** OpenAI 兼容 tool_choice。对象形态只允许指定工具名,属于收窄后的安全子集。 */
export type ToolChoice = "auto" | "required" | {
    type: "function";
    function: {
        name: string;
    };
};
/** 推理档位(OpenAI 兼容 reasoning_effort)。deepseek-v4 系是推理模型:reasoning_tokens 与正文
 * **共用同一个 max_tokens,且先花在推理上**。所以 max_tokens 不是"答案有多长",是"想+答的总额"。
 * 结构化微调用(意图分类/JSON 抽取)不需要想,给 "none" 既省钱又免掉被推理挤空正文的悬崖;
 * 主脑那种真需要想的调用,则要把预算按"推理+答案"来给。 */
export type ReasoningEffort = "none" | "minimal" | "low" | "medium" | "high";
/** 主脑流式默认预算。真机实测:画布 agent 首轮推理吃 1820-2050 tokens,老的 2048 被整包吃光
 * →零正文零工具调用→用户看到"对话出错"。
 * 为什么给到 8192 而不是刚好够用的 4096:**max_tokens 是上限不是预留**——只按真实产出计费,
 * 没用到的部分既不花钱也不增加延迟(整体仍由下面 300s 超时兜住)。而 0725 真机压测当时结论是
 * "2048 有余量"(最坏用到 68%),九天后同一调用点就涨到 1820-2050——prompt 一直在长,余量是会被吃掉的。
 * 既然抬高上限免费,就别把余量卡在"刚好够今天用"。 */
export declare const STREAM_MAX_TOKENS = 8192;
/**
 * Send messages to the LLM and parse tool calls from the response.
 * Non-streaming for simplicity; chat route handles SSE for text streaming.
 * opts 供窄职责调用方(如画布 masterAgent 意图分类)收紧温度/token/超时;缺省行为不变。
 */
export declare function callLLMWithTools(messages: ChatMessage[], tools?: ToolDefinition[], opts?: {
    model?: string;
    temperature?: number;
    maxTokens?: number;
    timeoutMs?: number;
    reasoningEffort?: ReasoningEffort;
    toolChoice?: ToolChoice;
    json?: boolean;
}): Promise<{
    text: string;
    toolCalls: ToolCallResult[];
    /** 上游的 finish_reason:"length" = 被 max_tokens 截断。解析失败的调用点靠它区分
     * 「模型胡说」与「话没说完」——两者报同一句日志时最费排查时间。 */
    finishReason?: string;
}>;
/** 瞬时断链的可重试判据。
 *
 * 0803 二次事故:主脑确认轮报 Bun 的 `The socket connection was closed unexpectedly`。
 * 真机取证——同形状确认轮重放 10/10 通过、到 api.deepseek.com 30/30 200——**是偶发的跨境链路
 * 抖动,不是配置错**。所以要治的不是"为什么断"(网络本来就会断),是"一次瞬断废掉一整轮"。
 *
 * 只认传输层故障与网关短暂不可用。**刻意不含**:
 *  - 4xx(400/401/429):重试只会白烧额度或把限流打得更死,而且错在请求本身,重试必然同样失败;
 *  - 自家 AbortSignal 超时:已经等满 300s 了,再来一发是把用户的等待翻倍;
 *  - 截断错(预算被推理吃光):那是确定性的,重试还是同一个结果。 */
export declare function isTransientStreamFailure(err: unknown): boolean;
/** 带状态码的上游 HTTP 失败。包一层是为了让"切备用通道"能按状态码判断,**而不是去 parse 错误文本**。 */
export declare class LlmHttpError extends Error {
    readonly status: number;
    constructor(status: number, message: string);
}
/** 主通道"这条路断了"的判据 —— 与"这次请求本身错了"分开。
 *
 * 命中的是**对方主机/网关不可用**:内网 dsv 单机下线是 ECONNREFUSED/ENOTFOUND/ETIMEDOUT/socket
 * closed,反代蓝绿切换是 502/503/504。命中的才允许切备用通道。
 * **刻意不含**:
 *  - 4xx:错在请求本身(模型名/参数/额度),换个模型只会把同一个错再犯一遍;
 *  - 用户取消(AbortError)不切换；通道超时在共享请求期限内允许换备用。
 * 也**不含**"被 max_tokens 截断"——那是确定性的,备用通道同样解不了。 */
export declare function isChannelUnavailable(err: unknown): boolean;
export declare function llmAccountFailureCode(raw: string): string | null;
/** 把整轮失败翻译成用户读得懂的一句话。
 *
 * 纪律照抄 narration/vendor-error.ts:**默认透传,只翻译认得出的那一类**。宁可漏翻一条陌生
 * 错误(用户看到原文,信息没丢),也不要把用户能自己修的问题说成"平台的锅"。
 *
 * 之所以非翻不可:Bun 的原串是 `The socket connection was closed unexpectedly. For more
 * information, pass \`verbose: true\` in the second argument to fetch()`——它教一个中国卖家
 * 去给 fetch() 传调试参数。这句会原样进对话气泡**并落库**,是纯粹的噪音。
 * 原文照旧进服务端日志,排障看 journal 不看话术。 */
export declare function describeTurnFailure(raw: string): string;
/**
 * Stream chat completions with SSE.
 * Yields delta text chunks and tool call fragments.
 */
export declare function streamLLMWithTools(messages: ChatMessage[], tools?: ToolDefinition[], opts?: {
    model?: string;
    maxTokens?: number;
    reasoningEffort?: ReasoningEffort;
    toolChoice?: ToolChoice;
    timeoutMs?: number;
    temperature?: number;
    json?: boolean;
}): AsyncGenerator<{
    type: "text" | "tool_call" | "done";
    content?: string;
    tool?: {
        id: string;
        name: string;
        arguments: string;
    };
}>;
