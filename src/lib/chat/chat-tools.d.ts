/**
 * Chat message types — shared message / tool-call shapes used across the
 * canvas-agent engine (run-turn / pm / master / copy) and chat-brain.
 *
 * 说明:本文件原先还承载遗留 /api/chat 路由的 4 个工具执行器
 * (generate_image / create_asset / export_design / search_brands) 与 dispatchToolCall。
 * 该路由是一条不接积分闭环的产图旁路,已随死代码清理删除(其职责由 canvas-agent/run-turn 取代),
 * 故此处仅保留仍被复用的消息类型。
 */
export interface ChatMessage {
    role: "system" | "user" | "assistant" | "tool";
    content: string;
    name?: string;
    tool_call_id?: string;
    tool_calls?: ChatToolCall[];
}
export interface ChatToolCall {
    id: string;
    type: "function";
    function: {
        name: string;
        arguments: string;
    };
}
