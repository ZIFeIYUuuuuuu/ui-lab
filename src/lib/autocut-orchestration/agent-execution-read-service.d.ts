import { PrismaClient } from "@prisma/client";
import { type SkillBinding, type SkillLoadEvidence, type SkillRouteAudit } from "@/lib/autocut-harness/contracts";
import { type TableTennisExecutionProjection } from "@/lib/autocut-harness/table-tennis-projection";
export declare function filterTableTennisExecutionByRenderJobs(projection: TableTennisExecutionProjection | null, availableRenderJobIds: ReadonlySet<string>): TableTennisExecutionProjection | null;
type ExecutionReadRow = Readonly<{
    id: string;
    projectId: string;
    requestedBy: string;
    status: string;
    orchestrationVersion: number;
    currentOperationId: string | null;
    createdAt: Date;
    updatedAt: Date;
    stateJson: string | null;
    project: Readonly<{
        id: string;
        userId: string;
        editingState: Readonly<{
            id: string;
            projectId: string;
            currentTimelineRevisionId: string | null;
            currentCutVersionId: string | null;
            selectionVersion: number;
            revisionCounter: number;
        }> | null;
    }>;
    operations: readonly ExecutionOperationRow[];
    timelinePreviews: readonly ExecutionPreviewRow[];
    renderJobs: readonly ExecutionRenderJobRow[];
    editingApprovals: readonly ExecutionApprovalBillingRow[];
}>;
type ExecutionRenderJobRow = Readonly<{
    id: string;
    projectId: string;
    idempotencyKey: string;
    timelineRevisionId: string;
    status: string;
    outputSha256: string | null;
    createdAt: Date;
}>;
type ExecutionApprovalBillingRow = Readonly<{
    currency: string;
    consumptions: readonly Readonly<{
        entryKind: string;
        calls: number;
        amountMicros: number;
    }>[];
}>;
type RenderCreditTransactionRow = Readonly<{
    delta: number;
    balanceAfter: number;
    createdAt: Date;
}>;
type ExecutionOperationRow = Readonly<{
    id: string;
    executionId: string;
    projectId: string;
    kind: string;
    state: string;
    version: number;
    inputDigest: string;
    /** Internal input used to identify the current independent-review request. */
    inputJson: string;
    rootIdempotencyKey: string;
    idempotencyKey: string;
    causationId: string | null;
    retryOfOperationId: string | null;
    approvalId: string | null;
    targetRevisionId: string | null;
    targetSelectionVersion: number | null;
    cancelRequestedAt: Date | null;
    cancelReasonCode: string | null;
    resultDigest: string | null;
    /** Internal result used to verify review receipts and project table-tennis lineage. */
    resultJson: string | null;
    failureCode: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
type ExecutionPreviewRow = Readonly<{
    id: string;
    projectId: string;
    executionId: string | null;
    operationId: string | null;
    timelineRevisionId: string;
    baseTimelineRevisionId: string | null;
    source: string;
    status: string;
    summaryJson: string;
    summaryDigest: string;
    expectedCurrentRevisionId: string | null;
    expectedSelectionVersion: number | null;
    acceptedAt: Date | null;
    acceptedBy: string | null;
    supersededAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}>;
export type ExecutionOperationProjection = Readonly<{
    id: string;
    executionId: string;
    projectId: string;
    kind: string;
    state: string;
    version: number;
    inputDigest: string;
    rootIdempotencyKey: string;
    idempotencyKey: string;
    causationId: string | null;
    retryOfOperationId: string | null;
    approvalId: string | null;
    targetRevisionId: string | null;
    targetSelectionVersion: number | null;
    cancelRequestedAt: Date | null;
    cancelReasonCode: string | null;
    resultDigest: string | null;
    failureCode: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
export type ExecutionPreviewProjection = Readonly<{
    id: string;
    projectId: string;
    executionId: string | null;
    operationId: string | null;
    timelineRevisionId: string;
    baseTimelineRevisionId: string | null;
    source: string;
    status: string;
    summaryJson: string;
    summaryDigest: string;
    expectedCurrentRevisionId: string | null;
    expectedSelectionVersion: number | null;
    acceptedAt: Date | null;
    acceptedBy: string | null;
    supersededAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}>;
export type ProjectEditingStateProjection = Readonly<{
    id: string;
    projectId: string;
    currentTimelineRevisionId: string | null;
    currentCutVersionId: string | null;
    selectionVersion: number;
    revisionCounter: number;
}>;
export type AgentExecutionProjection = Readonly<{
    id: string;
    projectId: string;
    requestedBy: string;
    status: string;
    version: number;
    currentOperationId: string | null;
    currentOperation: ExecutionOperationProjection | null;
    operations: readonly ExecutionOperationProjection[];
    previews: readonly ExecutionPreviewProjection[];
    latestSuccessfulRender: Readonly<{
        renderJobId: string;
        timelineRevisionId: string;
        outputSha256: string;
        createdAt: Date;
    }> | null;
    /** Publishable render outputs for this Execution, oldest first. */
    successfulRenders: readonly Readonly<{
        renderJobId: string;
        timelineRevisionId: string;
        outputSha256: string;
        createdAt: Date;
    }>[];
    billingSummary: Readonly<{
        provider: Readonly<{
            currency: string | null;
            settledCalls: number;
            settledAmountMicros: number;
            amountKnown: boolean;
            reservedCalls: number;
            reservedAmountMicros: number;
            releasedCalls: number;
            releasedAmountMicros: number;
            outstandingReservedCalls: number;
            outstandingReservedAmountMicros: number;
        }>;
        renderCredits: Readonly<{
            charged: number;
            refunded: number;
            netSpent: number;
            latestBalance: number | null;
        }>;
    }>;
    projectEditingState: ProjectEditingStateProjection | null;
    createdAt: Date;
    updatedAt: Date;
    skillBinding: SkillBinding | null;
    skillLoadEvidence: SkillLoadEvidence | null;
    skillRoute: SkillRouteAudit | null;
    /** Safe catalog/selection/output lineage facts; raw Operation JSON is omitted. */
    tableTennis: TableTennisExecutionProjection | null;
}>;
export type AgentExecutionReadRepository = Readonly<{
    findOwnedExecution(input: Readonly<{
        projectId: string;
        executionId: string;
        userId: string;
    }>): Promise<ExecutionReadRow | null>;
    findLatestOwnedActiveExecution(input: Readonly<{
        projectId: string;
        userId: string;
    }>): Promise<ExecutionReadRow | null>;
    findRenderCreditTransactions(input: Readonly<{
        userId: string;
        refIds: readonly string[];
    }>): Promise<readonly RenderCreditTransactionRow[]>;
}>;
export declare const ACTIVE_EXECUTION_READ_STATUSES: readonly ["running", "awaiting_user", "cancelling"];
export declare class AgentExecutionReadError extends Error {
    readonly code: "invalid_input" | "execution_not_found";
    constructor(code: "invalid_input" | "execution_not_found", message: string);
}
export declare function createPrismaAgentExecutionReadRepository(client?: PrismaClient): AgentExecutionReadRepository;
export declare const prismaAgentExecutionReadRepository: Readonly<{
    findOwnedExecution(input: Readonly<{
        projectId: string;
        executionId: string;
        userId: string;
    }>): Promise<ExecutionReadRow | null>;
    findLatestOwnedActiveExecution(input: Readonly<{
        projectId: string;
        userId: string;
    }>): Promise<ExecutionReadRow | null>;
    findRenderCreditTransactions(input: Readonly<{
        userId: string;
        refIds: readonly string[];
    }>): Promise<readonly RenderCreditTransactionRow[]>;
}>;
export declare function getAgentExecutionProjection(input: Readonly<{
    projectId: string;
    executionId: string;
    userId: string;
}>, repository?: AgentExecutionReadRepository): Promise<AgentExecutionProjection>;
/** Latest non-terminal Execution for restoring a project page after a reload. */
export declare function getLatestActiveAgentExecutionProjection(input: Readonly<{
    projectId: string;
    userId: string;
}>, repository?: AgentExecutionReadRepository): Promise<AgentExecutionProjection | null>;
export {};
