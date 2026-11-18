/**
 * The Harness boundary deliberately uses JSON-shaped values.  A model may
 * suggest a next step, but it cannot smuggle functions, class instances, or
 * non-JSON values into the policy/state layer.
 */
export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | readonly JsonValue[] | {
    readonly [key: string]: JsonValue;
};
export type JsonObject = {
    readonly [key: string]: JsonValue;
};
export declare const NEXT_STEP_PROPOSAL_SCHEMA: "autocut-next-step-proposal-v1";
export declare const EXECUTION_EVENT_SCHEMA: "autocut-execution-event-v1";
/** Immutable identity of the Skill actually admitted to an Execution. */
export declare const SKILL_BINDING_SCHEMA: "autocut-skill-binding-v1";
/** Evidence emitted by the official DSH runtime when it loads a Skill. */
export declare const SKILL_LOAD_EVIDENCE_SCHEMA: "autocut-skill-load-evidence-v1";
/** Immutable route/audit projection persisted with an Execution. */
export declare const SKILL_ROUTE_SCHEMA: "autocut-skill-route-v1";
export type SkillRouteSource = "user_selected" | "model_inferred";
export type SkillLoadRoute = "official_tool_result" | "official_user_message";
/**
 * A verified official-runtime Skill load.  `contentSha256` is the hash of the
 * exact local Skill resource bytes (and therefore matches the imported
 * manifest); `normalizedContentSha256` is the hash of the body returned by
 * the DSH plugin after it omits YAML front-matter. `rawContentSha256` keeps
 * the exact event text for forensic replay.
 */
export type SkillLoadEvidence = Readonly<{
    schemaVersion: typeof SKILL_LOAD_EVIDENCE_SCHEMA;
    skillId: string;
    /** Runtime/resource fingerprint bound to this load. */
    skillFingerprint: string;
    route: SkillLoadRoute;
    resource: string | null;
    contentSha256: string;
    normalizedContentSha256: string;
    rawContentSha256: string;
    resourceSha256: string | null;
    contentLength: number;
    eventId: string;
    eventSeq: number | null;
    eventDigest: string;
    sessionId: string;
    executionId: string | null;
}>;
/**
 * Stable, server-readable route facts.  The nested official event is copied
 * from the verified event stream; no model-authored route can satisfy a
 * write gate without this object.
 */
export type SkillRouteAudit = Readonly<{
    schemaVersion: typeof SKILL_ROUTE_SCHEMA;
    skillId: string;
    skillFingerprint: string;
    source: SkillRouteSource;
    materialSnapshotDigest: string;
    evidenceDigest: string | null;
    sessionId: string;
    executionId: string;
    officialSkillLoadEvent: SkillLoadEvidence | null;
}>;
export type SkillBinding = Readonly<{
    schemaVersion: typeof SKILL_BINDING_SCHEMA;
    id: string;
    name: string;
    /** Registry/runtime version, or a stable user-skill version marker. */
    version: string;
    /** Hash of the exact prompt delivered to the official runtime. */
    promptSha256: string;
    /** Filesystem Skill resource loaded by the official runtime, when any. */
    runtimeResource: string | null;
    runtimeResourceSha256: string | null;
    /** Manifest fingerprint that names the complete imported runtime bundle. */
    runtimeManifestFingerprint: string | null;
    source: "builtin_registry" | "user_skill" | "auto";
    /** Stable aliases used by persisted `skill_route` records. */
    skillId?: string;
    skillFingerprint?: string;
    routeSource?: SkillRouteSource;
}>;
/** Wire-compatible browser selection. The server resolves optional audit fields. */
export type SelectedEditingSkill = Readonly<{
    id: string;
    name: string;
    prompt: string;
    schemaVersion?: typeof SKILL_BINDING_SCHEMA;
    version?: string;
    promptSha256?: string;
    runtimeResource?: string | null;
    runtimeResourceSha256?: string | null;
    runtimeManifestFingerprint?: string | null;
    source?: SkillBinding["source"];
    skillId?: string;
    skillFingerprint?: string;
    routeSource?: SkillRouteSource;
}>;
export type AgentScope = Readonly<{
    tenantId: string;
    userId: string;
    projectId: string;
    sessionId: string;
    /** Server-derived role used only for capability gates; never model-authored. */
    role?: string;
}>;
export type ConversationMessage = Readonly<{
    role: "user" | "assistant" | "system";
    content: string;
}>;
export type ApprovalKind = "scope_budget" | "degradation" | "preview_replace" | "final_render" | "resume";
export declare const APPROVAL_KINDS: readonly ApprovalKind[];
export type OperationStatus = "queued" | "claimed" | "dispatched" | "awaiting_event" | "succeeded" | "failed" | "cancelled";
export declare const OPERATION_STATUSES: readonly OperationStatus[];
export type ExecutionStatus = "active" | "awaiting_user" | "stopping" | "completed" | "failed" | "blocked" | "cancelled" | "migration_pending" | "legacy_read_only";
/**
 * A narrow, read-only capability exposed to the model after a user issues an
 * EditingApproval.  It intentionally omits mutable budget/consumption state;
 * Policy still re-loads and validates the immutable fact before dispatch.
 */
export type ApprovalCapability = Readonly<{
    id: string;
    kind: ApprovalKind;
    inputDigest: string;
    /** Immutable operation binding copied from the issued approval fact only. */
    operationType: string | null;
    operationInput: JsonObject | null;
    targetRevisionId: string | null;
    targetSelectionVersion: number | null;
    previewId: string | null;
    expectedCurrentRevisionId: string | null;
    expiresAt: string;
}>;
export type CreateOperationAction = Readonly<{
    kind: "create_operation";
    operationType: string;
    input: JsonObject;
    idempotencyKey: string;
    expectedOperationVersion: number | null;
    approvalId: string | null;
}>;
export type RequestApprovalAction = Readonly<{
    kind: "request_approval";
    approvalKind: ApprovalKind;
    inputDigest: string;
    /**
     * Provider approvals bind one concrete operation and canonical input.  The
   * model submits `operationType` + `input`; this server-side contract holds
   * the derived digest plus the immutable binding. For preview_replace the
   * native tool omits the digest and the server derives it from the recovered
   * Preview capability before Policy admission.
     */
    operationType?: string | null;
    operationInput?: JsonObject | null;
    budgetCeilingMinor: number;
    requestedCallLimit?: number;
    targetRevisionId: string | null;
    targetSelectionVersion?: number | null;
    /** Required for preview_replace; identifies the ready immutable Preview. */
    previewId?: string | null;
    /** Required for preview_replace; the old pointer used by acceptance CAS. */
    expectedCurrentRevisionId?: string | null;
    expiresAt: string;
}>;
export type RetryOperationAction = Readonly<{
    kind: "retry_operation";
    operationId: string;
    operationVersion: number;
    idempotencyKey: string;
    reason: string;
}>;
export type NextStepAction = CreateOperationAction | RequestApprovalAction | RetryOperationAction | Readonly<{
    kind: "await_user";
    reason: string;
}> | Readonly<{
    kind: "stop_execution";
    reason: string;
}> | Readonly<{
    kind: "complete";
    summary: string;
}>;
/**
 * This is the only shape a model may submit to the agent.  `source` is kept
 * in the wire contract so a non-model caller cannot accidentally present a
 * server-side decision as a model proposal.  It is still not a safety
 * decision: the injected ExecutionPolicy must approve it again.
 */
export type NextStepProposal = Readonly<{
    schemaVersion: typeof NEXT_STEP_PROPOSAL_SCHEMA;
    source: "model";
    proposalId: string;
    executionId: string;
    baseExecutionVersion: number;
    action: NextStepAction;
    proposalDigest: string;
}>;
export type NextStepProposalDraft = Omit<NextStepProposal, "proposalDigest" | "action"> & Readonly<{
    action: (Omit<CreateOperationAction, "expectedOperationVersion" | "approvalId"> & Partial<Pick<CreateOperationAction, "expectedOperationVersion" | "approvalId">>) | (Omit<RequestApprovalAction, "targetRevisionId" | "targetSelectionVersion" | "requestedCallLimit"> & Partial<Pick<RequestApprovalAction, "targetRevisionId" | "targetSelectionVersion" | "requestedCallLimit">>) | RetryOperationAction | Readonly<{
        kind: "await_user" | "stop_execution";
        reason: string;
    }> | Readonly<{
        kind: "complete";
        summary: string;
    }>;
}>;
/**
 * The only shape accepted directly from the model runtime. Execution
 * identity, version, source, proposal id, and digest are server facts and
 * are deliberately absent from this draft.
 */
export type ModelNextStepDraft = Readonly<{
    action: NextStepProposalDraft["action"];
}>;
export type ExecutionEventEnvelope = Readonly<{
    schemaVersion: typeof EXECUTION_EVENT_SCHEMA;
    producer: string;
    eventId: string;
    executionId: string;
    operationId: string;
    operationVersion: number;
    payloadDigest: string;
    occurredAt: string;
    causationId: string | null;
    payload: JsonObject;
}>;
export type OperationSnapshot = Readonly<{
    operationId: string;
    executionId: string;
    operationType: string;
    version: number;
    status: OperationStatus;
    idempotencyKey: string;
    approvalId: string | null;
    /** Safe structured result persisted by the controlled backend, never raw Provider output. */
    result?: JsonObject | null;
}>;
export type ExecutionSnapshot = Readonly<{
    executionId: string;
    version: number;
    status: ExecutionStatus;
    activeOperationId: string | null;
    currentTimelineRevisionId: string | null;
    currentCutVersionId: string | null;
    selectionVersion: number;
    /** Safe stage ledger; production always supplies it so Harness can resume without inferring history from project rows. */
    operationHistory?: readonly OperationSnapshot[];
    approvalCapabilities: readonly ApprovalCapability[];
    /** Server-persisted Skill binding; absent only for legacy/non-editing executions. */
    skillBinding?: SkillBinding | null;
    /** Durable official load evidence, when this Execution has loaded a Skill. */
    skillLoadEvidence?: SkillLoadEvidence | null;
    /** Server-recovered successful outputs, oldest first, for multi-output resume. */
    successfulRenders?: readonly Readonly<{
        renderJobId: string;
        timelineRevisionId: string;
        outputSha256: string;
    }>[];
    /** Stable route projection used by write gates and recovery. */
    skillRoute?: SkillRouteAudit | null;
    /** Read-only, server-recovered Short Drama facts available to the model. */
    shortDramaContext?: ShortDramaWorkflowContext | null;
}>;
export type ShortDramaSourceMediaContext = Readonly<{
    id: string;
    kind: string;
    contentSha256: string | null;
    readabilityStatus: string;
    frameIndexStatus: string;
    analysisProxyStatus: string | null;
    audioIndexStatus: string | null;
    readyForAnalysis: boolean;
}>;
export type ShortDramaWorkflowContext = Readonly<{
    workflow: "short_drama";
    asOf: string;
    project: Readonly<{
        id: string;
        title: string;
        type: string;
        status: string;
        mode: string;
        inputBriefDigest: string | null;
        inputBriefLength: number;
    }>;
    sourceMedia: readonly ShortDramaSourceMediaContext[];
    confirmedScript: Readonly<{
        id: string;
        revision: number;
        status: string;
        confirmedAt: string;
        rawTextSha256: string | null;
        storySpec: Readonly<{
            id: string;
            status: string;
            contentSha256: string | null;
        }> | null;
    }> | null;
    revisionSelection: Readonly<{
        currentTimelineRevisionId: string | null;
        currentCutVersionId: string | null;
        selectionVersion: number;
        revisionCounter: number;
        latestAssemblyRevisionId: string | null;
        latestAssemblyStatus: string | null;
        latestAssemblyStorySpecId: string | null;
        latestAssemblyInputDigest: string | null;
        /**
         * Exact server-derived facts for accepting the newest still-current ready
         * Preview. Null when its current Revision or selection CAS has expired.
         */
        previewReplaceCapability: ShortDramaPreviewReplaceCapability | null;
        /**
         * Exact server-derived facts needed to request final-render approval.
         * Null unless one accepted Preview is still the project's current
         * TimelineRevision. The model may copy this object, never synthesize it.
         */
        finalRenderCapability: ShortDramaFinalRenderCapability | null;
    }>;
}>;
export type ShortDramaPreviewReplaceCapability = Readonly<{
    previewId: string;
    timelineRevisionId: string;
    expectedCurrentRevisionId: string | null;
    expectedSelectionVersion: number;
}>;
export type ShortDramaFinalRenderCapability = Readonly<{
    previewId: string;
    timelineRevisionId: string;
    expectedCurrentRevisionId: string;
    expectedSelectionVersion: number;
    documentSha256: string;
    catalogSha256: string;
    profile: Readonly<{
        version: string;
        width: number;
        height: number;
        fps: Readonly<{
            numerator: number;
            denominator: number;
        }>;
        audioTrackCount: number;
        subtitleTrackCount: number;
    }>;
}>;
export type PolicyDecisionOutcome = "accepted" | "rejected" | "ignored" | "awaiting_user" | "completed";
export type PolicyDecision = Readonly<{
    outcome: PolicyDecisionOutcome;
    code: string;
    summary: string;
    executionVersion: number;
    operation: OperationSnapshot | null;
    execution: ExecutionSnapshot | null;
    metadata: JsonObject;
}>;
export type PolicyProposalInput = Readonly<{
    scope: AgentScope;
    executionId: string;
    turnId: string;
    conversation: readonly ConversationMessage[];
    message: string;
    /** Server-resolved Skill identity carried through policy for admission/audit. */
    selectedEditingSkill?: SelectedEditingSkill | null;
    proposal: NextStepProposal;
}>;
export type PolicyWakeInput = Readonly<{
    scope: AgentScope;
    event: ExecutionEventEnvelope;
    proposal: NextStepProposal;
}>;
/**
 * The deterministic first phase of wake().  Production Policy adapters use
 * this port to commit/dedupe the worker event in Inbox before any model call
 * is made.  A `ready` ingress has only persisted the event; it has not
 * advanced an Operation or consumed a receipt.  A terminal ingress carries
 * the durable PolicyDecision so the Harness can replay it without invoking
 * the model again.
 */
export type PolicyWakeIngressInput = Readonly<{
    scope: AgentScope;
    event: ExecutionEventEnvelope;
}>;
export type PolicyWakeIngressResult = Readonly<{
    outcome: "ready" | "replayed" | "conflict" | "rejected";
    code: string;
    summary: string;
    execution: ExecutionSnapshot | null;
    decision: PolicyDecision | null;
}>;
export type PolicyRecoverInput = Readonly<{
    scope: AgentScope;
    executionId: string;
}>;
export type PolicyPrepareConverseInput = Readonly<{
    scope: AgentScope;
    executionId: string;
    conversation: readonly ConversationMessage[];
    message: string;
    selectedEditingSkill?: SelectedEditingSkill | null;
    editingScope?: Readonly<{
        sourceMediaIds: readonly string[];
        storySpecId?: string;
    }>;
}>;
export type PolicyFailConverseInput = Readonly<{
    scope: AgentScope;
    executionId: string;
    code: string;
    summary: string;
}>;
/**
 * The policy port is intentionally decision-shaped.  It may be backed by a
 * transactional state module in production, but the agent has no database
 * client and cannot bypass this port.
 */
export interface ExecutionPolicy {
    evaluateProposal(input: PolicyProposalInput): Promise<PolicyDecision>;
    evaluateWake(input: PolicyWakeInput): Promise<PolicyDecision>;
    /** Production admits/replays the Execution before the first model turn so project facts are server-bound. */
    prepareConverse?(input: PolicyPrepareConverseInput): Promise<ExecutionSnapshot | null>;
    /** Fail an admitted, still-empty first-turn Execution when the model cannot produce a valid action. */
    failConverse?(input: PolicyFailConverseInput): Promise<ExecutionSnapshot | null>;
    /** Optional for local fakes; required by the production Inbox-owned mode. */
    ingestWake?(input: PolicyWakeIngressInput): Promise<PolicyWakeIngressResult>;
    recover(input: PolicyRecoverInput): Promise<ExecutionSnapshot | null>;
}
export type ModelProposalRequest = Readonly<{
    phase: "converse" | "wake";
    scope: AgentScope;
    executionId: string;
    turnId: string | null;
    /** Server-recovered state; null is only valid for a new converse admission. */
    executionSnapshot: ExecutionSnapshot | null;
    /** The only base version the server permits this model turn to claim. */
    baseExecutionVersion: number;
    conversation: readonly ConversationMessage[];
    selectedEditingSkill?: SelectedEditingSkill | null;
    message: string;
    /**
     * On wake, a successful timeline result can carry server-derived Preview
     * capability facts. The model may copy those opaque facts into a
     * `preview_replace` request only when present; it must never derive or
     * invent a Preview identity or CAS target. `null` for the old Revision is
     * an explicit, valid first-timeline binding.
     */
    event: ExecutionEventEnvelope | null;
    /** Optional request-local sink for sanitized public progress events. */
    onEvent?: (event: unknown) => void;
}>;
/** The real Harness/model adapter is outside this module. */
export interface HarnessModelRuntime {
    /** Validate the local runtime composition before Policy admits a new Execution. */
    preflight?(): Promise<void> | void;
    propose(input: ModelProposalRequest): Promise<unknown>;
}
export type ConverseRequest = Readonly<{
    scope: AgentScope;
    conversation: readonly ConversationMessage[];
    selectedEditingSkill?: SelectedEditingSkill | null;
    message: string;
    /** Browser-selected resources, persisted when a new editing Execution is admitted. */
    editingScope?: Readonly<{
        sourceMediaIds: readonly string[];
        storySpecId?: string;
    }>;
    executionId?: string;
    turnId?: string;
    /** A decoded model response; raw values are validated before policy use. */
    proposal?: unknown;
    /** Optional request-local sink for sanitized public progress events. */
    onEvent?: (event: unknown) => void;
}>;
export type WakeRequest = Readonly<{
    scope: AgentScope;
    event: unknown;
    proposal?: unknown;
}>;
export type WakeShorthandRequest = Readonly<{
    scope: AgentScope;
    executionId: string;
    operationId: string;
    operationVersion: number;
    resultDigest: string;
    eventId: string;
    producer?: string;
    occurredAt?: string;
    causationId?: string | null;
    payload?: JsonObject;
    proposal?: unknown;
}>;
export type RecoverRequest = Readonly<{
    scope: AgentScope;
    executionId: string;
    afterSeq?: number;
}>;
export type AgentEventType = "converse_received" | "proposal_rejected" | "policy_decision" | "wake_received" | "wake_rejected" | "wake_duplicate" | "recovery_read"
/** Secret-safe receipt for one official DSH Session turn. */
 | "official_turn_trace"
/** Immutable, secret-safe RunManifest receipt emitted at run closeout. */
 | "run_manifest";
export type AgentEvent = Readonly<{
    seq: number;
    eventId: string;
    scope: AgentScope;
    executionId: string;
    turnId: string | null;
    type: AgentEventType;
    emittedAt: string;
    data: JsonObject;
}>;
export type DecisionReceipt = Readonly<{
    receiptId: string;
    status: "pending" | "completed";
    key: string;
    fingerprint: string;
    decision: PolicyDecision | null;
    result: AgentOperationResult | null;
}>;
export type WakeReceipt = DecisionReceipt & Readonly<{
    producer: string;
    eventId: string;
    executionId: string;
    operationId: string;
    operationVersion: number;
    payloadDigest: string;
}>;
export type ProposalReceipt = DecisionReceipt & Readonly<{
    executionId: string;
    turnId: string;
    proposalId: string;
    proposalDigest: string;
}>;
export type ProposalClaim = Readonly<{
    status: "claimed";
    receipt: ProposalReceipt;
}> | Readonly<{
    status: "existing";
    receipt: ProposalReceipt;
}> | Readonly<{
    status: "conflict";
    receipt: ProposalReceipt;
}>;
export type WakeClaim = Readonly<{
    status: "claimed";
    receipt: WakeReceipt;
}> | Readonly<{
    status: "existing";
    receipt: WakeReceipt;
}> | Readonly<{
    status: "conflict";
    receipt: WakeReceipt;
}>;
export interface HarnessEventStore {
    /** Production policy adapters own durable wake receipts; fakes keep the old local mode. */
    readonly wakeReceiptAuthority?: "event_store" | "policy";
    /** A durable pending proposal may be retried after a process restart. */
    readonly recoverPendingProposals?: boolean;
    /** Completed turn lookup prevents an HTTP retry from paying the model twice. */
    findCompletedProposalByTurn?(input: Readonly<{
        scope: AgentScope;
        executionId: string;
        turnId: string;
    }>): Promise<ProposalReceipt | null>;
    beginProposal(input: Readonly<{
        scope: AgentScope;
        executionId: string;
        turnId: string;
        proposalId: string;
        proposalDigest: string;
    }>): Promise<ProposalClaim>;
    completeProposal(key: string, result: AgentOperationResult): Promise<void>;
    beginWake(event: ExecutionEventEnvelope, scope: AgentScope): Promise<WakeClaim>;
    completeWake(key: string, result: AgentOperationResult): Promise<void>;
    append(input: Readonly<{
        scope: AgentScope;
        executionId: string;
        turnId: string | null;
        type: AgentEventType;
        data: JsonObject;
        emittedAt: string;
        /** Stable retry key for a turn/proposal or worker wake audit event. */
        idempotencyKey?: string;
    }>): Promise<AgentEvent>;
    read(scope: AgentScope, executionId: string, afterSeq?: number): Promise<readonly AgentEvent[]>;
}
export type AgentOperationResult = Readonly<{
    executionId: string;
    proposalId: string | null;
    proposalDigest: string | null;
    decision: PolicyDecision;
    event: AgentEvent | null;
    duplicate: boolean;
}>;
export type ConverseResult = AgentOperationResult;
export type WakeResult = AgentOperationResult;
export type RecoverResult = Readonly<{
    executionId: string;
    snapshot: ExecutionSnapshot | null;
    events: readonly AgentEvent[];
}>;
export declare class ProposalValidationError extends Error {
    readonly code: "proposal_not_object" | "proposal_unknown_fields" | "proposal_schema_version" | "proposal_source" | "proposal_field" | "proposal_action" | "proposal_digest" | "proposal_scope_field";
    constructor(code: "proposal_not_object" | "proposal_unknown_fields" | "proposal_schema_version" | "proposal_source" | "proposal_field" | "proposal_action" | "proposal_digest" | "proposal_scope_field", message: string);
}
export declare class EventValidationError extends Error {
    readonly code: "event_not_object" | "event_unknown_fields" | "event_field" | "event_payload" | "event_digest";
    constructor(code: "event_not_object" | "event_unknown_fields" | "event_field" | "event_payload" | "event_digest", message: string);
}
export declare function isJsonValue(value: unknown): value is JsonValue;
export declare function isJsonObject(value: unknown): value is JsonObject;
export declare function canonicalJson(value: unknown): string;
export declare function sha256(value: string): string;
export declare function digestJson(value: JsonValue): string;
export declare function digestNextStepProposal(value: Omit<NextStepProposal, "proposalDigest">): string;
export declare function createNextStepProposal(value: NextStepProposalDraft): NextStepProposal;
export declare function createExecutionEvent(value: Omit<ExecutionEventEnvelope, "schemaVersion" | "payloadDigest"> & {
    payload: JsonObject;
}): ExecutionEventEnvelope;
export declare function parseNextStepProposal(value: unknown): NextStepProposal;
/** Parse the constrained model shape before the server binds its facts. */
export declare function parseModelNextStepDraft(value: unknown): ModelNextStepDraft;
export declare function parseExecutionEvent(value: unknown): ExecutionEventEnvelope;
export declare function scopeKey(scope: AgentScope): string;
export declare function assertScope(scope: AgentScope): void;
export declare function isPlainObject(value: unknown): value is Record<string, unknown>;
