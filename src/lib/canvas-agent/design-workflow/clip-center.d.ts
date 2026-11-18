import type { AgentExecutionProjection } from "@/lib/autocut-orchestration/agent-execution-read-service";
import type { DesignPlan, DesignRunView, DesignStepKind, DesignStepStatus, QualityVerdict, RepairTarget } from "./types";
export declare const CLIP_CENTER_WORKFLOW_VERSION = "clip-center-agent-v1";
type ClipCenterStep = Readonly<{
    key: string;
    kind: DesignStepKind;
    title: string;
    status: DesignStepStatus;
    dependencies: readonly string[];
    attempts: number;
    expectedOutput: string;
    acceptance: readonly string[];
    sortOrder: number;
    input: Record<string, unknown>;
    output?: Record<string, unknown>;
    errorMessage?: string | null;
    startedAt?: string | null;
    completedAt?: string | null;
}>;
type ClipCenterProjection = Readonly<{
    view: DesignRunView;
    plan: DesignPlan;
    steps: readonly ClipCenterStep[];
    quality: Readonly<{
        verdict: QualityVerdict;
        hardFailures: readonly string[];
        repairTargets: readonly RepairTarget[];
    }>;
}>;
export declare function clipCenterDesignRunId(executionId: string): string;
export declare function clipCenterStepId(executionId: string, stepKey: string): string;
export declare function buildClipCenterWorkflowProjection(execution: AgentExecutionProjection): ClipCenterProjection;
export declare function projectClipCenterDesignRun(execution: AgentExecutionProjection): DesignRunView;
/**
 * Project the clip Harness Execution into the same high-level DesignRun
 * ledger used by the infinite canvas. AutoCutAgentExecution and
 * AutoCutOperation remain the domain-specific execution subledger; this
 * function makes the user-facing agent lifecycle and progress read model
 * identical across canvases.
 *
 * The projection is fail-open: a deployment without the latest DesignRun
 * migration still returns the in-memory view and keeps clip-center usable.
 */
export declare function syncClipCenterDesignRun(execution: AgentExecutionProjection): Promise<DesignRunView>;
export {};
