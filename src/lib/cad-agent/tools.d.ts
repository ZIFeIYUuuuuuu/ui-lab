import type { ToolDefinition } from "@/lib/chat/chat-brain";
export { DESIGN_PLAN_STEP, designPlanLine, latestRegisteredDesignPlan, parseDesignPlanLine, type RegisteredDesignPlan, type RegisteredDesignPlanParam, } from "./plan-format";
/**
 * 五个工具。名字是**三方握手面**:前端渲染思考链认它、大脑调用认它、run-turn 派发认它,
 * 改一个字三方同时失联,而 TypeScript 看不住字符串字面量 —— 所以名字由测试钉死。
 */
export declare const CAD_TOOL_SPECS: ToolDefinition[];
/**
 * 确认门锁住的工具:命中它就把本轮标成"等用户确认"。
 * 只锁登记方案这一个 —— 门的作用是**让用户在花钱之前看见方案**,而不是拦住花钱那一步本身
 * (拦花钱那一步是 run-turn 里"没有已登记方案就拒绝 build"的服务端判据,两者是两道不同的闸)。
 */
export declare const CAD_GATE_TOOLS: Set<string>;
