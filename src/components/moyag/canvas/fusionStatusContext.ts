import { createContext, useContext } from "react";

/**
 * 融合节点的瞬态运行状态(生成中/错误)。
 * 走 Context 而不塞进 node.data:data 会被整体持久化,刷新后残留假 running;
 * 也不能进 nodeTypes 闭包 —— nodeTypes 身份必须稳定,否则全画布节点重挂。
 */
export interface FusionStatus {
  runningId: string | null;
  errorById: Record<string, string>;
}

export const IDLE_FUSION_STATUS: FusionStatus = { runningId: null, errorById: {} };

export const FusionStatusContext = createContext<FusionStatus>(IDLE_FUSION_STATUS);

export function useFusionStatus(): FusionStatus {
  return useContext(FusionStatusContext);
}
