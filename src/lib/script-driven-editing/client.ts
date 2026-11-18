import { authFetch } from "@/store/auth";
import type { MediaCatalog, TimelineCommand, TimelineDocument } from "@/lib/manual-video-editor/timeline-domain";
import type { AutoCutAudioIndexJob, AutoCutSecondPassSelection, AutoCutStageTiming, AutoCutUnmatchedRequirement } from "@/lib/auto-cut-run/contracts";
import type { AudioIndexRunSnapshot } from "@/lib/auto-cut-run/audio-evidence-dependency";
import type { AssetFilenameSuggestion } from "@/lib/asset-grounding/filename-suggestion";
import type { AssetRecognitionSuggestion } from "@/lib/asset-grounding/recognition";
import type { AssetVisualMemory } from "@/lib/asset-grounding/contracts";
import type { SecondPassExecutionPlan } from "@/lib/second-pass-analysis/execution-plan";
import type { AutoCutModelWorkSummary } from "@/lib/auto-cut-run/contracts";
import { digestBlobSha256 } from "@/lib/browser-sha256";
import type { AgentOperationResult, ConversationMessage, SkillLoadEvidence, SkillRouteAudit } from "@/lib/autocut-harness/contracts";
import type { TableTennisExecutionProjection } from "@/lib/autocut-harness/table-tennis-projection";
import type { PublicAssistantStreamEvent } from "@/lib/autocut-harness/public-assistant-events";
import type { DesignRunView } from "@/lib/canvas-agent/design-workflow/types";
import {
  SOURCE_MEDIA_UPLOAD_SURFACES,
  type SourceMediaUploadSurface,
} from "@/lib/media-index/source-media-surface";
import { markProjectContentMutated } from "@/lib/projects/project-draft";
import type { BatchCutChatReply, BatchCutContinuation } from "@/lib/video-studio/batch-cut-chat";

export type Project = Readonly<{
  id: string;
  title: string;
  type: string;
  status: string;
  inputBrief?: string;
  updatedAt?: string;
}>;

export type AutoCutRun = Readonly<{
  id: string;
  projectId: string;
  workflowMode: "short_drama" | "variety_show";
  workflowVersion: string;
  storySpecId: string;
  status: string;
  currentStage: string;
  attemptCount: number;
  providerCallBudget?: number;
  providerCallsReserved?: number;
  providerCallsActual?: number;
  sourceMediaIds: readonly string[];
  mediaIndexJobIds: readonly string[];
  analysisProxyJobIds: readonly string[];
  audioIndexJobIds: readonly string[];
  audioIndexJobs?: readonly AutoCutAudioIndexJob[];
  audioIndexSnapshot?: AudioIndexRunSnapshot | null;
  visualInventoryJobIds: readonly string[];
  secondPassJobIds: readonly string[];
  secondPassSelection?: AutoCutSecondPassSelection | null;
  partialSelectionApproved?: boolean;
  candidateSelectionApproved?: boolean;
  secondPassUnmatchedRequirements: readonly AutoCutUnmatchedRequirement[];
  secondPassPlan?: SecondPassExecutionPlan | null;
  modelWork?: Readonly<{ visualInventory: AutoCutModelWorkSummary; secondPassAnalysis: AutoCutModelWorkSummary }>;
  assetGroundingSnapshotSha256: string | null;
  assetScopeMode?: "explicit" | "legacy_project" | string;
  assetProfileIds: readonly string[];
  confirmedAssetSourceMediaIds: readonly string[];
  evidenceJobIds: readonly string[];
  assemblyRevisionId: string | null;
  timelineRevisionId: string | null;
  renderJobId: string | null;
  failureCode: string | null;
  failureMessage: string | null;
  stageStatuses: Readonly<Record<string, { status: string; detail?: string | null }>>;
  stageTimings: Readonly<Record<string, AutoCutStageTiming>>;
  subtitleFx?: Readonly<{ status: "pending" | "skipped" | "ready" | "blocked"; cueCount: number; transitionCount: number }>;
  createdAt: string;
  updatedAt: string;
}>;

export type AutoCutRunSubmission = Readonly<{
  run: AutoCutRun;
  worker?: Readonly<{ status: string; pid?: number }> | null;
  workerWarning?: Readonly<{ code: string; message: string }>;
}>;

export type AgentExecutionOperation = Readonly<{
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
  cancelRequestedAt: string | null;
  cancelReasonCode: string | null;
  resultDigest: string | null;
  failureCode: string | null;
  createdAt: string;
  updatedAt: string;
}>;

export type AgentExecutionPreview = Readonly<{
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
  acceptedAt: string | null;
  acceptedBy: string | null;
  supersededAt: string | null;
  createdAt: string;
  updatedAt: string;
}>;

export type AgentExecutionProjection = Readonly<{
  id: string;
  projectId: string;
  requestedBy: string;
  status: string;
  assistantRequestInProgress?: boolean;
  version: number;
  currentOperationId: string | null;
  currentOperation: AgentExecutionOperation | null;
  operations: readonly AgentExecutionOperation[];
  previews: readonly AgentExecutionPreview[];
  latestSuccessfulRender: Readonly<{
    renderJobId: string;
    timelineRevisionId: string;
    outputSha256: string;
    createdAt: string;
  }> | null;
  successfulRenders?: readonly Readonly<{
    renderJobId: string;
    timelineRevisionId: string;
    outputSha256: string;
    createdAt: string;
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
  projectEditingState: Readonly<{
    id: string;
    projectId: string;
    currentTimelineRevisionId: string | null;
    currentCutVersionId: string | null;
    selectionVersion: number;
    revisionCounter: number;
  }> | null;
  createdAt: string;
  updatedAt: string;
  /** Server-verified Skill admission facts; raw stateJson is never exposed. */
  skillBinding?: Readonly<{
    schemaVersion: string;
    id: string;
    name: string;
    version: string;
    promptSha256: string;
    runtimeResource: string | null;
    runtimeResourceSha256: string | null;
    runtimeManifestFingerprint: string | null;
    source: "builtin_registry" | "user_skill" | "auto";
    skillId?: string;
    skillFingerprint?: string;
    routeSource?: "user_selected" | "model_inferred";
  }> | null;
  skillLoadEvidence?: SkillLoadEvidence | null;
  skillRoute?: SkillRouteAudit | null;
  /** Whitelisted table-tennis catalog, selection and output lineage facts. */
  tableTennis?: TableTennisExecutionProjection | null;
  /** Shared high-level Agent workflow projection used by canvas and clip center. */
  designRun?: DesignRunView | null;
}>;

export type RallyCatalogEntry = Readonly<{
  rallyId: string;
  sourceMediaId: string;
  sourceInPts: number;
  sourceOutPts: number;
  status: "eligible" | "needs_review";
  startSeconds?: number;
  endSeconds?: number;
  durationSeconds?: number;
  title?: string;
  sourceName?: string;
  sourcePreviewUrl?: string;
  tags?: readonly string[];
  score?: number;
  pointOutcome?: "winner" | "forced_error" | "unforced_error" | "net" | "out" | "missed_return" | "double_bounce" | "serve_fault" | "unknown";
  outcomeConfidence?: number | null;
  finalShotQuality?: "good" | "bad" | "uncertain";
  rallyQuality?: "highlight" | "ordinary" | "poor" | "uncertain";
  qualityScore?: number;
  qualityReasons?: readonly string[];
  evidenceSources?: readonly ("court" | "trajectory" | "contact" | "scoreboard" | "audio" | "outcome")[];
  evidence?: Readonly<{
    trajectoryConfidence?: number | null;
    contactConfidence?: number | null;
    scoreboardConfidence?: number | null;
    audioConfidence?: number | null;
    outcomeConfidence?: number | null;
    modelOnly?: boolean;
    conflicting?: boolean;
  }> | null;
  recommendationEligible?: boolean;
  completeConfidence?: number;
  targetCourtConfidence?: number;
  slowMotionRecommended?: boolean;
  highlight?: unknown;
  stateTrace?: unknown;
  startReason?: string;
  endReason?: string;
  contactEvents?: unknown;
  readonly [key: string]: unknown;
}>;

export type RallyCatalogProjection = Readonly<{
  operationId: string;
  createdAt: string;
  /** Server identity digests; null only for legacy responses predating the projection. */
  catalogDigest: string | null;
  directoryDigest: string | null;
  sourceSnapshotDigest: string | null;
  catalogTitle: string;
  rallyCount: number;
  eligibleCount: number;
  needsReviewCount: number;
  rallyCatalog: readonly RallyCatalogEntry[];
}>;

export type AgentExecutionConversationInput = Readonly<{
  message: string;
  conversation?: readonly ConversationMessage[];
  selectedEditingSkillId?: string;
  editingScope?: Readonly<{ sourceMediaIds: readonly string[]; storySpecId?: string }>;
  executionId?: string;
  turnId?: string;
  idempotencyKey?: string;
  sessionId?: string;
}>;

export type AgentPublicStreamEvent = PublicAssistantStreamEvent;

export type AssistantChatInput = Readonly<{
  message: string;
  conversation?: readonly ConversationMessage[];
  idempotencyKey: string;
}>;

export type AgentExecutionStopInput = Readonly<{
  requestIdempotencyKey: string;
  reasonCode: string;
}>;

export type AgentExecutionStoppedOperation = Readonly<{
  id: string;
  previousState: string;
  state: string;
  version: number;
  leaseReleased: boolean;
  cancellationRequested: boolean;
}>;

export type AgentExecutionReleasedReservation = Readonly<{
  approvalId: string;
  operationId: string;
  rootIdempotencyKey: string;
  calls: number;
  amountMicros: number;
  replayed: boolean;
}>;

export type AgentExecutionCleanupCandidate = Readonly<{
  id: string;
  storageKey: string;
  removed: boolean;
}>;

export type AgentExecutionStopResult = Readonly<{
  executionId: string;
  projectId: string;
  executionStatus: string;
  cancellationRequest: Readonly<{
    id: string;
    requestIdempotencyKey: string;
    requestDigest: string;
    requestedBy: string;
    reasonCode: string;
    requestedAt: string;
    replayed: boolean;
  }>;
  operations: readonly AgentExecutionStoppedOperation[];
  releasedReservations: readonly AgentExecutionReleasedReservation[];
  cleanup: readonly AgentExecutionCleanupCandidate[];
}>;

export type AgentExecutionApprovalRequest = Readonly<{
  id: string;
  projectId: string;
  executionId: string;
  kind: string;
  proposalDigest: string;
  actionDigest: string;
  inputDigest: string;
  /** Exact immutable provider Operation binding; null only for Preview CAS. */
  operationType: string | null;
  operationInputJson: string | null;
  requestedCallLimit: number;
  requestedAmountMinor: number;
  targetRevisionId: string | null;
  targetSelectionVersion: number | null;
  previewId: string | null;
  expectedCurrentRevisionId: string | null;
  expiresAt: string;
  createdAt: string;
}>;

export type AgentExecutionApprovalInput = Readonly<{
  approvalRequestId: string;
  requestIdempotencyKey: string;
  kind?: string;
  inputDigest?: string;
  targetRevisionId?: string | null;
  targetSelectionVersion?: number | null;
  callLimit: number;
  amountMicrosLimit: number;
  currency: string;
  expiresAt?: string;
}>;

export type AgentExecutionApproval = Readonly<{
  id: string;
  kind: string;
  projectId: string;
  executionId: string;
  inputDigest: string;
  inputSummaryJson: string;
  targetRevisionId: string | null;
  targetSelectionVersion: number | null;
  previewId: string | null;
  expectedCurrentRevisionId: string | null;
  callLimit: number;
  amountMicrosLimit: number;
  currency: string;
  expiresAt: string;
  approvedBy: string;
  approvedAt: string;
  approvalDigest: string;
}>;

/** Active immutable fact shape returned by the read-only recovery route. */
export type AgentExecutionActiveApproval = AgentExecutionApproval & Readonly<{
  revoked: false;
  revokedAt: null;
  scope: Readonly<{ projectId: string; executionId: string }>;
  input: Readonly<{ digest: string; summaryJson: string }>;
  target: Readonly<{ revisionId: string | null; selectionVersion: number | null }>;
}>;

export type AgentExecutionApprovalResult = Readonly<{
  approval: AgentExecutionApproval;
  approvalRequestId: string;
  request: AgentExecutionApprovalRequest;
  replayed: boolean;
}>;

export type AgentExecutionRevocationResult = Readonly<{
  approvalId: string;
  revocation: Readonly<{
    id: string;
    approvalId: string;
    reasonCode: string;
    revokedBy: string;
    revokedAt: string;
    revocationDigest: string;
  }>;
  replayed: boolean;
}>;

export type SourceMedia = Readonly<{
  id: string;
  projectId: string;
  kind: string;
  origin: string;
  originalName: string;
  mimeType: string;
  byteSize: string;
  contentSha256: string;
  readabilityStatus: string;
  frameIndexStatus: string;
  activeIndexJobId: string | null;
  deferAnalysis?: boolean;
  technicalIndexStatus?: string;
  previewUrl: string;
  thumbnailUrl?: string;
  storageStatus?: "available" | "missing" | "unavailable";
  dimensions?: Readonly<{ width: number; height: number; displayAspectRatio?: string }>;
  durationSeconds?: number;
  analysisProxyJobs: readonly AnalysisProxyJobSummary[];
  audioIndexJobs?: readonly AudioIndexSummary[];
  createdAt?: string;
  updatedAt?: string;
}>;

export type ProjectMediaItem = Readonly<{
  id: string;
  projectId: string;
  sourceMediaId: string | null;
  cutVersionId: string | null;
  kind: "image" | "video" | "audio" | "render_output";
  origin: "upload" | "image_generation" | "video_generation" | "auto_cut" | "manual_render";
  originRef: string;
  title: string;
  mimeType: string | null;
  readiness: "pending" | "ready" | "blocked" | "failed" | "archived";
  capabilities: readonly ("preview" | "timeline" | "frame_accurate" | "download")[];
  metadata: Readonly<Record<string, unknown>>;
  baked: boolean;
  state: "active" | "archived";
  createdAt: string;
  updatedAt: string;
}>;

export type CutVersion = Readonly<{
  id: string;
  projectId: string;
  renderJobId: string;
  timelineRevisionId: string;
  parentCutVersionId: string | null;
  origin: "automatic" | "manual";
  title: string;
  posterUrl: string | null;
  durationSeconds: number | null;
  outputSha256: string;
  favorite: boolean;
  note: string | null;
  displayOrder: number;
  state: "ready" | "archived";
  createdAt: string;
  updatedAt: string;
  mediaItem: ProjectMediaItem | null;
}>;

export type SourceMediaState = Readonly<{
  sourceMedia: readonly SourceMedia[];
  recoveryWarnings: readonly Readonly<{ sourceMediaId: string; code: string; message: string }>[];
  workerWarning?: Readonly<{ code: string; message: string }>;
}>;

export type AssetProfileSummary = Readonly<{
  id: string;
  kind: string;
  name: string;
  aliases: readonly string[];
  referenceUrls: readonly string[];
  description: string | null;
  visualMemory?: AssetVisualMemory | null;
  status: string;
  contentSha256: string;
  verificationMode: "visual" | "text_only";
  links: readonly Readonly<{
    sourceMediaId: string;
    status: string;
    provenance: string;
    confidence: number | null;
  }>[];
}>;

export type AssetOccurrenceSummary = Readonly<{
  id: string;
  assetProfile: Readonly<{ id: string; kind: string; name: string }>;
  sourceMediaId: string;
  analysisWindowId: string;
  visualInventoryJobId: string;
  sourceInPts: string;
  sourceOutPts: string;
  status: string;
  decision: "present" | "absent" | "uncertain" | string;
  confidence: number;
  rationale: string;
  model: string;
  createdAt: string;
}>;

export type SourceMediaFilmstrip = Readonly<{
  status: "ready";
  sourceMediaId: string;
  cacheKey: string;
  sampleIntervalSeconds: number;
  thumbnail: Readonly<{ width: number; height: number }>;
  source: Readonly<{ width: number; height: number; durationSeconds: number }>;
  frames: readonly Readonly<{ index: number; timeSeconds: number; url: string }>[];
}> | Readonly<{
  status: "unavailable";
  sourceMediaId: string;
  cacheKey?: string;
  sampleIntervalSeconds?: number;
  thumbnail?: Readonly<{ width: number; height: number }>;
  reason: string;
}>;

export type SourceMediaIngestResult = Readonly<{
  id: string;
  projectId: string;
  frameIndexStatus: string;
  deduplicated?: boolean;
}>;

export type SourceMediaPipelineJobRef = Readonly<{
  id: string;
  sourceMediaId: string;
  status: string;
  replayed?: boolean;
}>;

export type AgentStreamOperationResult = AgentOperationResult & Readonly<{
  requestId?: string | null;
}>;

export type SourceMediaIngestResponse = Readonly<{
  sourceMedia: SourceMediaIngestResult;
  jobs: readonly SourceMediaPipelineJobRef[];
  analysisProxyJobs: readonly SourceMediaPipelineJobRef[];
  audioIndexJobs: readonly SourceMediaPipelineJobRef[];
  pipelineWarning?: Readonly<{ code: string; message: string }>;
  workerWarning?: Readonly<{ code: string; message: string }>;
}>;

export type AnalysisProxyJobSummary = Readonly<{
  id: string;
  status: string;
  attemptCount: number;
  lastErrorCode: string | null;
  lastError: string | null;
}>;

export type AnalysisProxyJob = AnalysisProxyJobSummary & Readonly<{ sourceMediaId: string }>;

export type AudioIndexSummary = Readonly<{
  id: string;
  status: string;
  stage: string;
  attemptCount: number;
  lastErrorCode: string | null;
  lastError: string | null;
}>;

export type MediaIndexJob = Readonly<{
  id: string;
  sourceMediaId: string;
  status: string;
  stage: string;
  attemptCount: number;
  lastErrorCode: string | null;
  lastError: string | null;
  sourceMedia?: Readonly<{
    projectId: string;
    frameIndexStatus: string;
    readabilityStatus: string;
  }>;
}>;

export type ScriptCompilation = Readonly<{
  status: "draft" | "ready" | "needs_clarification" | "invalid";
  script: Readonly<{
    id: string;
    revision: number;
    name: string | null;
    status: string;
    rawText: string;
    projectBrief: string | null;
    confirmedAt: string | null;
  }>;
  storySpec: StorySpec | null;
  questions: readonly ClarificationQuestion[];
  sourceQuotes: readonly SourceQuote[];
}>;

export type ClarificationQuestion = Readonly<{ field: string; question: string }>;
export type SourceQuote = Readonly<{ text: string; source: string }>;
export type StorySpec = Readonly<{
  id: string;
  status: string;
  beats: readonly StoryBeat[];
}>;
export type StoryBeat = Readonly<{
  id: string;
  ordinal: number;
  scriptQuote: string;
  quoteSource: string;
  requirements: readonly BeatRequirement[];
  queryPack?: Readonly<{
    sourceQuotes: readonly string[];
    sequence?: Readonly<{ groupId: string; index: number; count: number; targetDurationSeconds: number | null }>;
    groupContext?: Readonly<{
      scriptQuote: string;
      targetDurationSeconds: number | null;
      durationToleranceSeconds: number | null;
      requirements: readonly BeatRequirement[];
    }>;
  }>;
}>;
export type BeatRequirement = Readonly<{
  kind: string;
  evidenceMode?: string | null;
  scriptQuote: string;
  quoteSource: string;
  id?: string;
}>;

export type VisualInventoryStatus = Readonly<{
  sourceMediaId: string;
  technicalStatus: Readonly<{ readabilityStatus: string; frameIndexStatus: string }>;
  semanticStatus: string;
  jobs: readonly VisualInventoryJobSummary[];
}>;
export type VisualInventoryJobSummary = Readonly<{
  id: string;
  analysisWindowId: string;
  replayOfJobId: string | null;
  status: string;
  attemptCount: number;
  lastErrorCode: string | null;
}>;
export type VisualInventoryJob = Readonly<{
  id: string;
  sourceMediaId: string;
  analysisWindowId: string;
  profile: string;
  status: string;
  attemptCount: number;
  replayOfJobId: string | null;
  lastErrorCode: string | null;
  lastError: string | null;
  technicalStatus: Readonly<{ readabilityStatus: string; frameIndexStatus: string }>;
  semanticStatus: string;
}>;
export type VisualInventorySpan = Readonly<{
  id: string;
  jobId: string;
  sourceMediaId: string;
  analysisWindowId: string;
  sourceInPts: string;
  sourceOutPts: string;
  description: string;
  subjects: readonly string[];
  actions: readonly string[];
  scene: string;
  visibleText: readonly string[];
  confidence: number;
  status: string;
  modelVersion: string;
  promptVersion: string;
  schemaVersion: string;
  sampledFps: number;
  proxySha256: string;
  rawResponseRef: string | null;
  failureCode: string | null;
}>;

export type EvidenceJob = Readonly<{
  id: string;
  projectId: string;
  storySpecId: string;
  requirementId: string;
  sourceMediaId: string;
  analysisWindowId: string;
  visualInventorySpanId: string;
  evidenceIndexVersionId: string;
  coverage: string;
  status: string;
  attemptCount: number;
  lastErrorCode: string | null;
  lastError: string | null;
  sourceHash: string;
  proxySha256: string;
  transport: string;
}>;
export type EvidenceSpan = Readonly<{
  id: string;
  storySpecId: string;
  requirementId: string;
  scriptQuote: string;
  sourceMediaId: string;
  analysisWindowId: string;
  evidenceJobId: string;
  sourceInPts: string | null;
  sourceOutPts: string | null;
  status: string;
  eligible: boolean;
  confidence: number | null;
  rationale: string;
  localVerification: unknown;
  failureCode: string | null;
}>;

export type AssemblyRevision = Readonly<{
  id: string;
  projectId: string;
  storySpecId: string;
  plannerVersion: string;
  topK: number;
  status: string;
  semanticProfile: string;
  semanticStatus: string;
  semanticFallbackReason: string | null;
  createdAt: string;
  candidates: readonly AssemblyCandidate[];
  selections: readonly AssemblySelection[];
}>;
export type AssemblyCandidate = Readonly<{
  beatId: string;
  candidateId: string;
  sourceMediaId: string;
  analysisWindowId: string | null;
  evidenceSpanId: string | null;
  sourceInPts: number;
  sourceOutPts: number;
  score: number;
  scoreComponents: unknown;
  deterministicReason: string;
  backendDecision: string | null;
  backendWarnings: readonly string[];
  modelDecision: string | null;
  finalDecision: string | null;
  semanticWarnings: readonly string[];
  semanticReason: string | null;
  semanticScore: number | null;
  provenance: Record<string, unknown>;
  rank: number;
}>;
export type AssemblySelection = Readonly<{ beatId: string; ordinal: number; candidateId: string | null; status: string; reason: string | null }>;

export type RenderJob = Readonly<{
  id: string;
  timelineRevisionId: string;
  status: string;
  replayed?: boolean;
  failureCode?: string;
  failureMessage?: string;
  manifest?: unknown;
  profile?: Readonly<{ width: number; height: number }> | null;
  artifact?: Readonly<{ url: string; outputSha256: string }>;
  worker?: Readonly<{ status: string; pid?: number | null }> | null;
  workerWarning?: Readonly<{ code: string; message: string }>;
}>;

export type TimelineRevision = Readonly<{
  id: string;
  projectId: string;
  sequence: number;
  parentRevisionId: string | null;
  assemblyRevisionId: string | null;
  documentSha256: string;
  catalogSha256: string;
  origin: string;
  actorKind: string;
  actorId: string;
  createdAt: string;
  timeline: TimelineDocument;
  mediaCatalog: MediaCatalog;
}>;

export type TimelineCommandResult = Readonly<{
  timelineRevisionId: string;
  parentTimelineRevisionId: string;
  revision: number;
  timeline: TimelineDocument;
  mediaCatalog: MediaCatalog;
  replayed: boolean;
}>;

export type ManualTimelineCommand = TimelineCommand | Readonly<{ type: "ReplaceProjectMedia"; sourceMediaId: string; clipId: string; startSeconds: number; endSeconds: number }> | Readonly<{
  type: "AddProjectMedia";
  mediaItemId: string;
  clipId: string;
  trackId: string;
  timelineStartTicks: number;
}> | Readonly<{ type: "Undo" | "Redo" }> | Readonly<{
  type: "ReleaseManualOverride";
  targetKind: "clip" | "transition" | "audio_policy" | "text";
  targetKey: string;
}>;

export type EditingApiErrorPayload = Readonly<{ error?: string; code?: string; requestId?: string }>;

export function sendBatchCutChat(projectId: string, input: {
  message: string;
  conversation: readonly { role: "user" | "assistant"; content: string }[];
  sourceIds: readonly string[];
  continuation?: BatchCutContinuation;
}) {
  return requestJson<BatchCutChatReply>(`/api/video/editing/projects/${encodeURIComponent(projectId)}/batch-cut-chat`, {
    method: "POST", body: JSON.stringify(input), signal: AbortSignal.timeout(input.continuation?.kind === "inspect" ? 80_000 : 45_000),
  });
}

export class EditingApiError extends Error {
  readonly status: number;
  readonly code: string | null;
  readonly requestId: string | null;

  constructor(message: string, status: number, code: string | null = null, requestId: string | null = null) {
    super(message);
    this.name = "EditingApiError";
    this.status = status;
    this.code = code;
    this.requestId = requestId;
  }
}

async function requestJson<T>(input: RequestInfo | URL, init: RequestInit = {}): Promise<T> {
  const read = !init.method || init.method.toUpperCase() === "GET";
  const controller = read && !init.signal ? new AbortController() : null;
  const timeout = controller ? setTimeout(() => controller.abort(), 15_000) : null;
  try {
    const response = await authFetch(input, {
      cache: "no-store",
      ...init,
      ...(controller ? { signal: controller.signal } : {}),
      headers: {
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...init.headers,
      },
    });
    const payload = await response.json().catch(() => ({})) as EditingApiErrorPayload & T;
    if (!response.ok) {
      throw new EditingApiError(payload.error || `请求失败（${response.status}）`, response.status, payload.code || null, payload.requestId || response.headers.get("x-request-id"));
    }
    return payload as T;
  } catch (error) {
    if (controller?.signal.aborted) throw new EditingApiError("读取剪辑数据超时，请重试", 408, "read_timeout");
    throw error;
  } finally {
    if (timeout !== null) clearTimeout(timeout);
  }
}

function postJson<T>(input: RequestInfo | URL, body: unknown): Promise<T> {
  return requestJson<T>(input, { method: "POST", body: JSON.stringify(body) });
}

function postJsonWithHeaders<T>(input: RequestInfo | URL, body: unknown, headers: HeadersInit): Promise<T> {
  return requestJson<T>(input, { method: "POST", body: JSON.stringify(body), headers });
}

export async function consumeAgentEventStream(
  response: Response,
  onEvent?: (event: AgentPublicStreamEvent) => void,
): Promise<AgentStreamOperationResult> {
  if (!response.body) throw new EditingApiError("剪辑进度流为空", 502, "agent_stream_empty");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let eventName = "message";
  let dataLines: string[] = [];
  let result: AgentStreamOperationResult | null = null;
  const dispatch = (name: string, data: string) => {
    if (!data) return;
    let payload: unknown;
    try { payload = JSON.parse(data); } catch { return; }
    if (name === "progress" || name === "text") {
      const event = payload as AgentPublicStreamEvent;
      if ((event.type === "stage" && typeof event.label === "string") || (event.type === "text" && typeof event.delta === "string")) onEvent?.(event);
    } else if (name === "result") {
      result = payload as AgentStreamOperationResult;
    } else if (name === "error") {
      const error = payload as EditingApiErrorPayload;
      throw new EditingApiError(error.error || "剪辑任务处理失败", 500, error.code || null, error.requestId || null);
    }
  };
  const consume = (chunk: string) => {
    buffer += chunk;
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() || "";
    for (const line of lines) {
      if (!line) { dispatch(eventName, dataLines.join("\n")); eventName = "message"; dataLines = []; continue; }
      if (line.startsWith(":")) continue;
      if (line.startsWith("event:")) eventName = line.slice(6).trim();
      else if (line.startsWith("data:")) dataLines.push(line.slice(5).trimStart());
    }
  };
  for (;;) {
    const part = await reader.read();
    if (part.done) break;
    consume(decoder.decode(part.value, { stream: true }));
  }
  consume(decoder.decode());
  if (buffer || dataLines.length) dispatch(eventName, dataLines.join("\n"));
  if (!result) throw new EditingApiError("剪辑进度流提前结束", 502, "agent_stream_incomplete");
  return result;
}

async function postAgentEventStream(
  input: RequestInfo | URL,
  body: AgentExecutionConversationInput,
  onEvent?: (event: AgentPublicStreamEvent) => void,
): Promise<AgentStreamOperationResult> {
  const idempotencyKey = body.idempotencyKey?.trim();
  const response = await authFetch(input, {
    method: "POST",
    cache: "no-store",
    body: JSON.stringify(body),
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
      ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
    },
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => ({})) as EditingApiErrorPayload;
    throw new EditingApiError(payload.error || `请求失败（${response.status}）`, response.status, payload.code || null, payload.requestId || response.headers.get("x-request-id"));
  }
  return consumeAgentEventStream(response, onEvent);
}

function projectPath(projectId: string) {
  return encodeURIComponent(projectId);
}

export async function listProjects() {
  return (await requestJson<{ projects?: readonly Project[] }>("/api/projects")).projects || [];
}

export async function getProject(projectId: string) {
  return (await requestJson<{ project: Project }>(`/api/projects/${projectPath(projectId)}`)).project;
}

export async function getSourceMediaState(projectId: string, options: Readonly<{ surface?: SourceMediaUploadSurface }> = {}): Promise<SourceMediaState> {
  const query = options.surface ? `?surface=${encodeURIComponent(options.surface)}` : "";
  const result = await requestJson<{
    sourceMedia?: readonly SourceMedia[];
    recoveryWarnings?: readonly Readonly<{ sourceMediaId: string; code: string; message: string }>[];
    workerWarning?: Readonly<{ code: string; message: string }>;
  }>(`/api/video/editing/projects/${projectPath(projectId)}/source-media${query}`);
  return {
    sourceMedia: result.sourceMedia || [],
    recoveryWarnings: result.recoveryWarnings || [],
    ...(result.workerWarning ? { workerWarning: result.workerWarning } : {}),
  };
}

export async function listSourceMedia(projectId: string, options: Readonly<{ surface?: SourceMediaUploadSurface }> = { surface: SOURCE_MEDIA_UPLOAD_SURFACES.videoStudio }) {
  return (await getSourceMediaState(projectId, options)).sourceMedia;
}

export async function listProjectMedia(projectId: string, options: Readonly<{ surface?: SourceMediaUploadSurface }> = { surface: SOURCE_MEDIA_UPLOAD_SURFACES.videoStudio }) {
  const query = options.surface ? `?surface=${encodeURIComponent(options.surface)}` : "";
  return (await requestJson<{ mediaItems?: readonly ProjectMediaItem[] }>(`/api/video/editing/projects/${projectPath(projectId)}/project-media${query}`)).mediaItems || [];
}

export async function deleteProjectMediaItem(projectId: string, mediaItemId: string) {
  await requestJson<{ deleted: true }>(`/api/video/editing/projects/${projectPath(projectId)}/project-media`, {
    method: "DELETE",
    body: JSON.stringify({ mediaItemId }),
  });
  markProjectContentMutated(projectId);
}

export async function admitSourceMediaToProjectLibrary(projectId: string, sourceMediaId: string) {
  const mediaItem = (await postJson<{ mediaItem: ProjectMediaItem }>(`/api/video/editing/projects/${projectPath(projectId)}/project-media`, { action: "admit_source_media", sourceMediaId })).mediaItem;
  markProjectContentMutated(projectId);
  return mediaItem;
}

export async function admitGeneratedImageToProjectLibrary(projectId: string, assetId: string) {
  const mediaItem = (await postJson<{ mediaItem: ProjectMediaItem }>(`/api/video/editing/projects/${projectPath(projectId)}/project-media`, { action: "admit_generated_image", assetId })).mediaItem;
  markProjectContentMutated(projectId);
  return mediaItem;
}

export async function admitGeneratedVideoToProjectLibrary(projectId: string, videoTaskId: string) {
  const mediaItem = (await postJson<{ mediaItem: ProjectMediaItem }>(`/api/video/editing/projects/${projectPath(projectId)}/project-media`, { action: "admit_generated_video", videoTaskId })).mediaItem;
  markProjectContentMutated(projectId);
  return mediaItem;
}

export async function listCutVersions(projectId: string) {
  return (await requestJson<{ cutVersions?: readonly CutVersion[] }>(`/api/video/editing/projects/${projectPath(projectId)}/cut-versions`)).cutVersions || [];
}

export async function openCutVersionForManual(projectId: string, cutVersionId: string) {
  return requestJson<{ cutVersion: CutVersion; timelineRevisionId: string }>(`/api/video/editing/projects/${projectPath(projectId)}/cut-versions/${encodeURIComponent(cutVersionId)}?action=open_for_manual`);
}

export async function addCutVersionAsFlattenedMedia(projectId: string, cutVersionId: string) {
  const mediaItem = (await postJson<{ mediaItem: ProjectMediaItem }>(`/api/video/editing/projects/${projectPath(projectId)}/cut-versions/${encodeURIComponent(cutVersionId)}`, { action: "use_as_flattened_media" })).mediaItem;
  markProjectContentMutated(projectId);
  return mediaItem;
}

export async function updateCutVersionMetadata(projectId: string, cutVersionId: string, input: Partial<Pick<CutVersion, "title" | "favorite" | "note">> & { archived?: boolean }) {
  const cutVersion = (await postJson<{ cutVersion: CutVersion }>(`/api/video/editing/projects/${projectPath(projectId)}/cut-versions/${encodeURIComponent(cutVersionId)}`, { action: "update_metadata", ...input })).cutVersion;
  markProjectContentMutated(projectId);
  return cutVersion;
}

export async function listAssetProfiles(projectId: string) {
  return (await requestJson<{ assetProfiles?: readonly AssetProfileSummary[] }>(`/api/video/editing/projects/${projectPath(projectId)}/asset-profiles`)).assetProfiles || [];
}

export async function createAssetProfile(projectId: string, input: { name: string; kind?: string; aliases?: readonly string[]; referenceUrls?: readonly string[]; description?: string; visualMemory?: AssetVisualMemory | null }) {
  const assetProfile = (await postJson<{ assetProfile: AssetProfileSummary }>(`/api/video/editing/projects/${projectPath(projectId)}/asset-profiles`, { action: "create", ...input })).assetProfile;
  markProjectContentMutated(projectId);
  return assetProfile;
}

export async function updateAssetProfile(projectId: string, input: { assetProfileId: string; name: string; kind?: string; aliases?: readonly string[]; referenceUrls?: readonly string[]; description?: string; visualMemory?: AssetVisualMemory | null }) {
  const assetProfile = (await postJson<{ assetProfile: AssetProfileSummary }>(`/api/video/editing/projects/${projectPath(projectId)}/asset-profiles`, { action: "update", ...input })).assetProfile;
  markProjectContentMutated(projectId);
  return assetProfile;
}

export async function suggestAssetFromFilename(projectId: string, fileName: string) {
  return (await postJson<{ suggestion: AssetFilenameSuggestion }>(`/api/video/editing/projects/${projectPath(projectId)}/asset-profiles`, { action: "suggest_from_filename", fileName })).suggestion;
}

export async function recognizeAssetReferences(projectId: string, references: readonly Readonly<{ id: string; fileName: string; sourceUrl: string }>[]) {
  return (await postJson<{ recognitions?: readonly AssetRecognitionSuggestion[] }>(`/api/video/editing/projects/${projectPath(projectId)}/asset-profiles`, { action: "recognize_references", references })).recognitions || [];
}

export async function linkAssetProfileSources(projectId: string, assetProfileId: string, sourceMediaIds: readonly string[], status: "confirmed" | "rejected" = "confirmed") {
  const links = (await postJson<{ links: AssetProfileSummary["links"] }>(`/api/video/editing/projects/${projectPath(projectId)}/asset-profiles`, { action: "link_sources", assetProfileId, sourceMediaIds, status, confirmedByUser: true })).links;
  markProjectContentMutated(projectId);
  return links;
}

export async function listAssetOccurrences(projectId: string, options: Partial<{ sourceMediaId: string; visualInventoryJobId: string; assetProfileId: string }> = {}) {
  const query = new URLSearchParams();
  if (options.sourceMediaId) query.set("sourceMediaId", options.sourceMediaId);
  if (options.visualInventoryJobId) query.set("jobId", options.visualInventoryJobId);
  if (options.assetProfileId) query.set("assetProfileId", options.assetProfileId);
  const suffix = query.toString() ? `?${query.toString()}` : "";
  return (await requestJson<{ assetOccurrences?: readonly AssetOccurrenceSummary[] }>(`/api/video/editing/projects/${projectPath(projectId)}/asset-occurrences${suffix}`)).assetOccurrences || [];
}

export async function uploadAssetReference(file: File) {
  const body = new FormData();
  body.append("file", file);
  body.append("scope", "asset_reference");
  const response = await authFetch("/api/upload", { method: "POST", body });
  const payload = await response.json().catch(() => ({})) as { url?: string; error?: string };
  if (!response.ok || !payload.url) throw new EditingApiError(payload.error || "资产参考图上传失败", response.status || 500);
  return payload.url;
}

export async function getSourceMediaFilmstrip(projectId: string, sourceMediaId: string, options: Partial<{ sampleIntervalSeconds: number; width: number; height: number }> = {}) {
  const query = new URLSearchParams();
  if (options.sampleIntervalSeconds !== undefined) query.set("interval", String(options.sampleIntervalSeconds));
  if (options.width !== undefined) query.set("width", String(options.width));
  if (options.height !== undefined) query.set("height", String(options.height));
  const suffix = query.toString() ? `?${query.toString()}` : "";
  return requestJson<SourceMediaFilmstrip>(`/api/video/editing/projects/${projectPath(projectId)}/source-media/${encodeURIComponent(sourceMediaId)}/filmstrip${suffix}`);
}

export async function getMediaIndexJob(projectId: string, jobId: string) {
  return (await requestJson<{ job: MediaIndexJob }>(`/api/video/editing/projects/${projectPath(projectId)}/source-media?jobId=${encodeURIComponent(jobId)}`)).job;
}

export async function getAnalysisProxyJob(projectId: string, jobId: string) {
  return (await requestJson<{ job: AnalysisProxyJob }>(`/api/video/editing/projects/${projectPath(projectId)}/source-media?analysisProxyJobId=${encodeURIComponent(jobId)}`)).job;
}

export async function registerLocalSource(
  projectId: string,
  localPath: string,
  originalName?: string,
  options: Readonly<{ prepareAudioIndex?: boolean; surface?: SourceMediaUploadSurface }> = {},
) {
  const result = await postJson<SourceMediaIngestResponse>(
    `/api/video/editing/projects/${projectPath(projectId)}/source-media`,
    { action: "register_local", localPath, originalName, sourceSurface: options.surface, needsAudioIndex: options.prepareAudioIndex === true },
  );
  markProjectContentMutated(projectId);
  return result;
}

export async function uploadSourceMedia(
  projectId: string,
  file: File,
  options: Readonly<{
    onProgress?: (percent: number) => void;
    surface?: SourceMediaUploadSurface;
    /** AudioIndex is intentionally opt-in; table-tennis edits do not need ASR. */
    prepareAudioIndex?: boolean;
  }> = {},
) {
  if (file.size <= 0) throw new EditingApiError("媒体文件为空", 400);
  // Keep each JSON/base64 request small enough to report useful progress on
  // slow uplinks. A 4 MiB part can leave the UI apparently frozen for minutes
  // because fetch exposes no request-body progress event. The server upload
  // protocol is ordinal/idempotent, so smaller parts are safe and resumable.
  const chunkSize = 512 * 1024;
  const expectedSha256 = await digestBlobSha256(file, chunkSize, (processed, total) => {
    options.onProgress?.(Math.round((processed / total) * 10));
  });
  const path = `/api/video/editing/projects/${projectPath(projectId)}/source-media`;
  const session = await postJson<{ id: string }>(path, {
    action: "create_upload",
    originalName: file.name,
    mimeType: file.type || "video/mp4",
    expectedByteSize: String(file.size),
    expectedSha256,
  });
  const totalChunks = Math.ceil(file.size / chunkSize);
  for (let ordinal = 0; ordinal < totalChunks; ordinal += 1) {
    const bytes = new Uint8Array(await file.slice(ordinal * chunkSize, Math.min(file.size, (ordinal + 1) * chunkSize)).arrayBuffer());
    await postJson(path, {
      action: "upload_part",
      sessionId: session.id,
      ordinal,
      contentBase64: bytesToBase64(bytes),
      sha256: await digestSha256(bytes),
    });
    options.onProgress?.(10 + Math.round(((ordinal + 1) / totalChunks) * 80));
  }
  // Technical indexing and the visual proxy are always prepared. AudioIndex is
  // opt-in because visual-only workflows, including table-tennis highlights,
  // must not create an unserviceable ASR queue item.
  const completed = await postJson<SourceMediaIngestResponse>(path, {
    action: "complete_upload",
    sessionId: session.id,
    ...(options.surface ? { sourceSurface: options.surface } : {}),
    needsAudioIndex: options.prepareAudioIndex === true,
  });
  options.onProgress?.(100);
  markProjectContentMutated(projectId);
  return completed;
}

export async function retrySourceMediaIndex(
  projectId: string,
  sourceMediaId: string,
  options: Readonly<{ prepareAudioIndex?: boolean; technicalOnly?: boolean }> = {},
) {
  return postJson<SourceMediaIngestResponse>(
    `/api/video/editing/projects/${projectPath(projectId)}/source-media`,
    { action: "index", sourceMediaId, needsAudioIndex: options.prepareAudioIndex === true, technicalOnly: options.technicalOnly === true },
  );
}

export async function dismissSourceMediaFromClipCenter(projectId: string, sourceMediaId: string) {
  const result = await postJson<{ removed: number }>(
    `/api/video/editing/projects/${projectPath(projectId)}/source-media`,
    { action: "dismiss_from_clip_center", sourceMediaId },
  );
  markProjectContentMutated(projectId);
  return result;
}

export async function compileScript(
  projectId: string,
  script: string,
  projectBrief: string | undefined,
  idempotencyKey: string,
  options: Readonly<{ name?: string; sourceScriptId?: string }> = {},
) {
  const result = await postJson<ScriptCompilation>(`/api/video/editing/projects/${projectPath(projectId)}/visual-execution-scripts`, {
    script,
    projectBrief,
    idempotencyKey,
    ...(options.name ? { name: options.name } : {}),
    ...(options.sourceScriptId ? { sourceScriptId: options.sourceScriptId } : {}),
  });
  markProjectContentMutated(projectId);
  return result;
}

export async function saveScriptDraft(
  projectId: string,
  script: string,
  projectBrief?: string,
  options: Readonly<{ name?: string; createNew?: boolean }> = {},
) {
  const result = await postJson<ScriptCompilation>(`/api/video/editing/projects/${projectPath(projectId)}/visual-execution-scripts`, {
    action: "save_draft",
    script,
    projectBrief,
    ...(options.name ? { name: options.name } : {}),
    ...(options.createNew ? { createNew: true } : {}),
  });
  markProjectContentMutated(projectId);
  return result;
}

export async function deleteScriptDraft(projectId: string, scriptId: string) {
  const result = await postJson<{ deleted: true }>(
    `/api/video/editing/projects/${projectPath(projectId)}/visual-execution-scripts`,
    { action: "delete_draft", scriptId },
  );
  markProjectContentMutated(projectId);
  return result;
}

export async function createAgentExecution(projectId: string, input: AgentExecutionConversationInput) {
  const idempotencyKey = input.idempotencyKey?.trim();
  return postJsonWithHeaders<AgentOperationResult>(
    `/api/video/editing/projects/${projectPath(projectId)}/agent-executions`,
    input,
    idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {},
  );
}

export function createAgentExecutionStream(
  projectId: string,
  input: AgentExecutionConversationInput,
  onEvent?: (event: AgentPublicStreamEvent) => void,
) {
  return postAgentEventStream(
    `/api/video/editing/projects/${projectPath(projectId)}/agent-executions?stream=1`,
    input,
    onEvent,
  );
}

export async function createAssistantChat(projectId: string, input: AssistantChatInput) {
  return postJsonWithHeaders<Readonly<{ message: string; turnId?: string; replayed?: boolean }>>(
    `/api/video/editing/projects/${projectPath(projectId)}/assistant-chat`,
    input,
    { "Idempotency-Key": input.idempotencyKey },
  );
}

export async function converseAgentExecution(projectId: string, executionId: string, input: AgentExecutionConversationInput) {
  const idempotencyKey = input.idempotencyKey?.trim();
  return postJsonWithHeaders<AgentOperationResult>(
    `/api/video/editing/projects/${projectPath(projectId)}/agent-executions/${encodeURIComponent(executionId)}/converse`,
    input,
    idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {},
  );
}

export function converseAgentExecutionStream(
  projectId: string,
  executionId: string,
  input: AgentExecutionConversationInput,
  onEvent?: (event: AgentPublicStreamEvent) => void,
) {
  return postAgentEventStream(
    `/api/video/editing/projects/${projectPath(projectId)}/agent-executions/${encodeURIComponent(executionId)}/converse?stream=1`,
    input,
    onEvent,
  );
}

export async function getAgentExecution(projectId: string, executionId: string) {
  return requestJson<AgentExecutionProjection>(`/api/video/editing/projects/${projectPath(projectId)}/agent-executions/${encodeURIComponent(executionId)}`);
}

/**
 * Read the latest server-validated rally directory for one Harness Execution.
 * The browser submits only the authenticated user's selected IDs; the server
 * verifies the latest persisted catalog and writes the durable selection.
 */
export async function getRallyCatalog(projectId: string, executionId: string): Promise<RallyCatalogProjection> {
  const payload = await requestJson<{ catalog?: unknown }>(
    `/api/video/editing/projects/${projectPath(projectId)}/agent-executions/${encodeURIComponent(executionId)}/rally-catalog`,
  );
  return parseRallyCatalogProjection(payload.catalog);
}

export async function submitRallySelection(
  projectId: string,
  executionId: string,
  rallyIds: readonly string[],
  selectionTitle?: string,
) {
  return requestJson<{ selection: Record<string, unknown> }>(
    `/api/video/editing/projects/${projectPath(projectId)}/agent-executions/${encodeURIComponent(executionId)}/rally-catalog`,
    {
      method: "POST",
      body: JSON.stringify({ rallyIds, ...(selectionTitle?.trim() ? { selectionTitle: selectionTitle.trim() } : {}) }),
    },
  );
}

/** Validate the narrow catalog response before UI code consumes any ids/PTS. */
export function parseRallyCatalogProjection(value: unknown): RallyCatalogProjection {
  if (!isRecord(value)) throw new EditingApiError("回合目录响应格式无效", 502, "catalog_invalid");
  const operationId = nonEmptyText(value.operationId);
  const createdAt = nonEmptyText(value.createdAt);
  const digestValues = [value.catalogDigest, value.directoryDigest, value.sourceSnapshotDigest];
  const hasDigestMetadata = digestValues.some((digest) => digest !== undefined);
  const digests = hasDigestMetadata
    ? digestValues.map((digest) => typeof digest === "string" && SHA256.test(digest) ? digest.toLowerCase() : null)
    : [null, null, null] as const;
  if (hasDigestMetadata && digests.some((digest) => digest === null)) {
    throw new EditingApiError("回合目录身份 digest 无效", 502, "catalog_invalid");
  }
  const catalogTitle = nonEmptyText(value.catalogTitle) || "乒乓球完整回合目录";
  const rallyCatalogRaw = value.rallyCatalog;
  if (!operationId || !createdAt || !Number.isFinite(Date.parse(createdAt)) || !Array.isArray(rallyCatalogRaw) || rallyCatalogRaw.length < 1 || rallyCatalogRaw.length > 200) {
    throw new EditingApiError("回合目录响应缺少有效身份或条目", 502, "catalog_invalid");
  }
  const rallyCatalog = rallyCatalogRaw.map((item, index) => parseRallyCatalogEntry(item, index));
  const rallyCount = nonNegativeInteger(value.rallyCount);
  const eligibleCount = nonNegativeInteger(value.eligibleCount);
  const needsReviewCount = nonNegativeInteger(value.needsReviewCount);
  const computedEligible = rallyCatalog.filter((item) => item.status === "eligible").length;
  const computedNeedsReview = rallyCatalog.filter((item) => item.status === "needs_review").length;
  if (rallyCount !== rallyCatalog.length || eligibleCount !== computedEligible || needsReviewCount !== computedNeedsReview) {
    throw new EditingApiError("回合目录计数与条目不一致", 502, "catalog_invalid");
  }
  return {
    operationId,
    createdAt,
    catalogDigest: digests[0],
    directoryDigest: digests[1],
    sourceSnapshotDigest: digests[2],
    catalogTitle,
    rallyCount,
    eligibleCount,
    needsReviewCount,
    rallyCatalog: Object.freeze(rallyCatalog),
  };
}

function parseRallyCatalogEntry(value: unknown, index: number): RallyCatalogEntry {
  if (!isRecord(value)) throw new EditingApiError(`回合目录第 ${index + 1} 项格式无效`, 502, "catalog_invalid");
  const rallyId = nonEmptyText(value.rallyId);
  const sourceMediaId = nonEmptyText(value.sourceMediaId);
  const sourceInPts = safeInteger(value.sourceInPts);
  const sourceOutPts = safeInteger(value.sourceOutPts);
  const status = value.status === "eligible" || value.status === "needs_review" ? value.status : null;
  if (!rallyId || !sourceMediaId || sourceInPts === null || sourceOutPts === null || sourceOutPts <= sourceInPts || !status) {
    throw new EditingApiError(`回合目录第 ${index + 1} 项缺少有效 rallyId/PTS/status`, 502, "catalog_invalid");
  }
  const optionalNumbers = ["startSeconds", "endSeconds", "durationSeconds", "score", "completeConfidence", "targetCourtConfidence"] as const;
  for (const key of optionalNumbers) {
    if (value[key] !== undefined && !Number.isFinite(value[key])) throw new EditingApiError(`回合目录第 ${index + 1} 项 ${key} 无效`, 502, "catalog_invalid");
  }
  const pointOutcomes = ["winner", "forced_error", "unforced_error", "net", "out", "missed_return", "double_bounce", "serve_fault", "unknown"] as const;
  if (value.pointOutcome !== undefined && (typeof value.pointOutcome !== "string" || !pointOutcomes.includes(value.pointOutcome as typeof pointOutcomes[number]))) {
    throw new EditingApiError(`回合目录第 ${index + 1} 项 pointOutcome 无效`, 502, "catalog_invalid");
  }
  if (value.outcomeConfidence !== undefined && value.outcomeConfidence !== null
    && (typeof value.outcomeConfidence !== "number" || !Number.isFinite(value.outcomeConfidence) || value.outcomeConfidence < 0 || value.outcomeConfidence > 1)) {
    throw new EditingApiError(`回合目录第 ${index + 1} 项 outcomeConfidence 无效`, 502, "catalog_invalid");
  }
  if (value.finalShotQuality !== undefined && !["good", "bad", "uncertain"].includes(String(value.finalShotQuality))) {
    throw new EditingApiError(`回合目录第 ${index + 1} 项 finalShotQuality 无效`, 502, "catalog_invalid");
  }
  if (value.rallyQuality !== undefined && !["highlight", "ordinary", "poor", "uncertain"].includes(String(value.rallyQuality))) {
    throw new EditingApiError(`回合目录第 ${index + 1} 项 rallyQuality 无效`, 502, "catalog_invalid");
  }
  if (value.qualityScore !== undefined
    && (typeof value.qualityScore !== "number" || !Number.isFinite(value.qualityScore) || value.qualityScore < 0 || value.qualityScore > 100)) {
    throw new EditingApiError(`回合目录第 ${index + 1} 项 qualityScore 无效`, 502, "catalog_invalid");
  }
  if (value.qualityReasons !== undefined
    && (!Array.isArray(value.qualityReasons) || value.qualityReasons.some((reason) => typeof reason !== "string" || !reason.trim()))) {
    throw new EditingApiError(`回合目录第 ${index + 1} 项 qualityReasons 无效`, 502, "catalog_invalid");
  }
  if (value.recommendationEligible !== undefined && typeof value.recommendationEligible !== "boolean") {
    throw new EditingApiError(`回合目录第 ${index + 1} 项 recommendationEligible 无效`, 502, "catalog_invalid");
  }
  const tags = value.tags === undefined
    ? undefined
    : Array.isArray(value.tags) && value.tags.every((tag) => typeof tag === "string")
      ? Object.freeze(value.tags.map((tag) => tag.trim()).filter(Boolean))
      : (() => { throw new EditingApiError(`回合目录第 ${index + 1} 项 tags 无效`, 502, "catalog_invalid"); })();
  // The server route strips contact-sheet base64. Strip it again defensively
  // so an older deployment cannot cause a large blob to enter React state.
  const { previewImageBase64: _previewImageBase64, ...safe } = value;
  return {
    ...safe,
    rallyId,
    sourceMediaId,
    sourceInPts,
    sourceOutPts,
    status,
    ...(tags ? { tags } : {}),
  } as RallyCatalogEntry;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

const SHA256 = /^[a-f0-9]{64}$/iu;

function nonEmptyText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function safeInteger(value: unknown): number | null {
  return Number.isSafeInteger(value) ? Number(value) : null;
}

function nonNegativeInteger(value: unknown): number {
  return Number.isSafeInteger(value) && Number(value) >= 0 ? Number(value) : -1;
}

export async function getLatestActiveAgentExecution(projectId: string) {
  return (await requestJson<{ execution?: AgentExecutionProjection | null }>(`/api/video/editing/projects/${projectPath(projectId)}/agent-executions`)).execution || null;
}

export async function listTimelinePreviews(projectId: string, status?: "ready" | "accepted" | "superseded") {
  const suffix = status ? `?status=${encodeURIComponent(status)}` : "";
  return (await requestJson<{ previews?: readonly AgentExecutionPreview[] }>(`/api/video/editing/projects/${projectPath(projectId)}/timeline-previews${suffix}`)).previews || [];
}

/**
 * Accepts one already-authorized Preview through the server CAS boundary.
 * The UI must pass an approval fact returned by the approval API; an empty or
 * invented approval id is rejected before any request is sent.
 */
export async function acceptTimelinePreview(projectId: string, previewId: string, approvalId: string) {
  const normalizedApprovalId = approvalId.trim();
  if (!normalizedApprovalId) throw new EditingApiError("接受 Preview 需要 preview_replace 审批", 409, "approval_required");
  return postJson<AgentExecutionPreview>(
    `/api/video/editing/projects/${projectPath(projectId)}/timeline-previews/${encodeURIComponent(previewId)}/accept`,
    { approvalId: normalizedApprovalId },
  );
}

export async function stopAgentExecution(projectId: string, executionId: string, input: AgentExecutionStopInput) {
  return postJsonWithHeaders<AgentExecutionStopResult>(
    `/api/video/editing/projects/${projectPath(projectId)}/agent-executions/${encodeURIComponent(executionId)}/stop`,
    input,
    { "Idempotency-Key": input.requestIdempotencyKey },
  );
}

export async function listPendingAgentExecutionApprovals(projectId: string, executionId: string) {
  return (await requestJson<{ requests?: readonly AgentExecutionApprovalRequest[] }>(`/api/video/editing/projects/${projectPath(projectId)}/agent-executions/${encodeURIComponent(executionId)}/approval-requests`)).requests || [];
}

/**
 * Read-only recovery of active immutable Approval facts. This is separate from
 * pending approval requests: a refresh/reopen must recover issued approvals
 * without reissuing or trusting a browser-created approval id.
 */
export async function listActiveAgentExecutionApprovals(projectId: string, executionId: string) {
  return (await requestJson<{ approvals?: readonly AgentExecutionActiveApproval[] }>(`/api/video/editing/projects/${projectPath(projectId)}/agent-executions/${encodeURIComponent(executionId)}/approvals`)).approvals || [];
}

export async function approveAgentExecutionApproval(projectId: string, executionId: string, input: AgentExecutionApprovalInput) {
  return postJsonWithHeaders<AgentExecutionApprovalResult>(
    `/api/video/editing/projects/${projectPath(projectId)}/agent-executions/${encodeURIComponent(executionId)}/approvals`,
    input,
    { "Idempotency-Key": input.requestIdempotencyKey },
  );
}

export async function revokeAgentExecutionApproval(projectId: string, executionId: string, approvalId: string, input: Readonly<{ requestIdempotencyKey: string; reasonCode: string }>) {
  return postJsonWithHeaders<AgentExecutionRevocationResult>(
    `/api/video/editing/projects/${projectPath(projectId)}/agent-executions/${encodeURIComponent(executionId)}/approvals/${encodeURIComponent(approvalId)}/revoke`,
    input,
    { "Idempotency-Key": input.requestIdempotencyKey },
  );
}

export async function listAutoCutRuns(projectId: string) {
  return (await requestJson<{ runs?: readonly AutoCutRun[] }>(`/api/video/editing/projects/${projectPath(projectId)}/auto-cut-runs`)).runs || [];
}

export async function createAutoCutRun(projectId: string, input: { sourceMediaIds: readonly string[]; assetProfileIds?: readonly string[]; storySpecId: string; idempotencyKey: string; workflowMode?: "short_drama" | "variety_show" }) {
  return postJson<AutoCutRunSubmission>(`/api/video/editing/projects/${projectPath(projectId)}/auto-cut-runs`, input);
}

export async function getAutoCutRun(projectId: string, runId: string) {
  return requestJson<AutoCutRunSubmission>(`/api/video/editing/projects/${projectPath(projectId)}/auto-cut-runs/${encodeURIComponent(runId)}`);
}

export async function approveAutoCutCandidates(projectId: string, runId: string, input: { assemblyRevisionId?: string; allowPartial?: boolean }) {
  return postJson<AutoCutRunSubmission>(`/api/video/editing/projects/${projectPath(projectId)}/auto-cut-runs/${encodeURIComponent(runId)}`, { action: "approve_candidates", ...input });
}

export async function retryAutoCutRender(projectId: string, runId: string) {
  return postJson<AutoCutRunSubmission>(`/api/video/editing/projects/${projectPath(projectId)}/auto-cut-runs/${encodeURIComponent(runId)}`, { action: "retry_render" });
}

export async function replaceAssemblyCandidate(projectId: string, revisionId: string, beatId: string, candidateId: string, idempotencyKey: string, autoCutRunId?: string) {
  return postJson<AssemblyRevision>(`/api/video/editing/projects/${projectPath(projectId)}/assembly-revisions/${encodeURIComponent(revisionId)}/replace`, { beatId, candidateId, idempotencyKey, ...(autoCutRunId ? { autoCutRunId } : {}) });
}

export async function listScripts(projectId: string) {
  return (await requestJson<readonly ScriptCompilation[]>(`/api/video/editing/projects/${projectPath(projectId)}/visual-execution-scripts`));
}

export async function confirmScript(projectId: string, scriptId: string) {
  return postJson<ScriptCompilation>(`/api/video/editing/projects/${projectPath(projectId)}/visual-execution-scripts/${encodeURIComponent(scriptId)}/confirm`, {});
}

export async function listVisualInventory(projectId: string) {
  return (await requestJson<{ visualInventory?: readonly VisualInventoryStatus[] }>(`/api/video/editing/projects/${projectPath(projectId)}/visual-inventory`)).visualInventory || [];
}

export async function getVisualInventoryJob(projectId: string, jobId: string) {
  return (await requestJson<{ job: VisualInventoryJob }>(`/api/video/editing/projects/${projectPath(projectId)}/visual-inventory?jobId=${encodeURIComponent(jobId)}`)).job;
}

export async function listVisualSpans(projectId: string, sourceMediaId: string) {
  return (await requestJson<{ spans?: readonly VisualInventorySpan[] }>(`/api/video/editing/projects/${projectPath(projectId)}/visual-inventory?sourceMediaId=${encodeURIComponent(sourceMediaId)}`)).spans || [];
}

export async function enqueueVisualInventory(projectId: string, sourceMediaIds?: readonly string[]) {
  return (await postJson<{ jobs?: readonly VisualInventoryJobSummary[] }>(`/api/video/editing/projects/${projectPath(projectId)}/visual-inventory`, { action: "enqueue", sourceMediaIds, profile: "overview_balanced" })).jobs || [];
}

export async function replayVisualInventory(projectId: string, jobId: string, reason: string) {
  return (await postJson<{ job: VisualInventoryJobSummary }>(`/api/video/editing/projects/${projectPath(projectId)}/visual-inventory`, { action: "replay", jobId, reason })).job;
}

export async function enqueueEvidence(projectId: string, storySpecId: string) {
  return postJson<{ indexVersion: { id: string; status: string }; jobs: readonly EvidenceJob[] }>(`/api/video/editing/projects/${projectPath(projectId)}/evidence-jobs`, { storySpecId, coverage: "verify" });
}

export async function getEvidenceJob(projectId: string, jobId: string) {
  return (await requestJson<{ job: EvidenceJob }>(`/api/video/editing/projects/${projectPath(projectId)}/evidence-jobs/${encodeURIComponent(jobId)}`)).job;
}

export async function listEvidenceSpans(projectId: string, storySpecId: string) {
  return (await requestJson<{ evidenceSpans?: readonly EvidenceSpan[] }>(`/api/video/editing/projects/${projectPath(projectId)}/evidence-spans?storySpecId=${encodeURIComponent(storySpecId)}`)).evidenceSpans || [];
}

export async function listAssemblyRevisions(projectId: string) {
  return (await requestJson<{ assemblyRevisions?: readonly AssemblyRevision[] }>(`/api/video/editing/projects/${projectPath(projectId)}/assembly-revisions`)).assemblyRevisions || [];
}

export async function createAssembly(projectId: string, storySpecId: string, idempotencyKey: string) {
  return postJson<AssemblyRevision>(`/api/video/editing/projects/${projectPath(projectId)}/assembly-revisions`, { storySpecId, topK: 3, semanticProfile: "semantic", idempotencyKey });
}

export async function getAssembly(projectId: string, revisionId: string) {
  return requestJson<AssemblyRevision>(`/api/video/editing/projects/${projectPath(projectId)}/assembly-revisions/${encodeURIComponent(revisionId)}`);
}

export async function getTimelineRevision(revisionId: string) {
  return requestJson<TimelineRevision>(`/api/video/editing/timeline-revisions/${encodeURIComponent(revisionId)}`);
}

export async function getLatestTimelineRevision(projectId: string) {
  const result = await requestJson<{ revision: TimelineRevision | null }>(`/api/video/editing/projects/${projectPath(projectId)}/timeline-revisions`);
  return result.revision;
}

export async function applyTimelineCommand(input: {
  timelineRevisionId: string;
  baseRevision: number;
  commandId: string;
  command: ManualTimelineCommand;
}) {
  return postJson<TimelineCommandResult>(`/api/video/editing/timeline-revisions/${encodeURIComponent(input.timelineRevisionId)}/commands`, {
    baseRevision: input.baseRevision,
    commandId: input.commandId,
    command: input.command,
  });
}

export async function ensureTimelineRevision(projectId: string) {
  const editor = await requestJson<{ editor: { revision: number } }>(`/api/video/manual-editor?projectId=${encodeURIComponent(projectId)}`);
  try {
    await postJson(`/api/video/manual-editor/initialize`, { projectId, baseRevision: editor.editor.revision });
  } catch (error) {
    if (!(error instanceof EditingApiError) || error.status !== 409) throw error;
  }
  const result = await postJson<{ status: string; timelineRevisionId?: string; reasonMessage?: string }>(`/api/video/editing/projects/${projectPath(projectId)}/timeline-revisions`, {});
  if (result.status !== "migrated" || !result.timelineRevisionId) throw new EditingApiError(result.reasonMessage || "TimelineRevision 尚未生成", 409);
  return result.timelineRevisionId;
}

/** Opens a project-owned empty timeline when it has no automatic revision yet. */
export async function ensureManualTimelineWorkspace(projectId: string) {
  const result = await postJson<{ status: string; timelineRevisionId?: string }>(`/api/video/editing/projects/${projectPath(projectId)}/timeline-revisions`, { action: "bootstrap_manual" });
  if (result.status !== "bootstrapped" || !result.timelineRevisionId) throw new EditingApiError("手动剪辑时间线尚未创建", 409);
  return result.timelineRevisionId;
}

/** Creates one writable manual child without mutating the selected source revision. */
export async function branchManualTimelineWorkspace(projectId: string, sourceTimelineRevisionId: string) {
  const result = await postJson<{ status: string; timelineRevisionId?: string }>(`/api/video/editing/projects/${projectPath(projectId)}/timeline-revisions`, {
    action: "branch_manual",
    sourceTimelineRevisionId,
  });
  if (result.status !== "branched" || !result.timelineRevisionId) throw new EditingApiError("自动成片尚未接入手动时间线", 409);
  return result.timelineRevisionId;
}

/**
 * Resolves the production manual workspace without trusting a browser-cached
 * revision id as authority. A missing/forbidden/stale selection falls back to
 * the server-owned current pointer; an empty project gets one durable manual
 * root revision.
 */
export async function resolveManualTimelineRevision(projectId: string, requestedRevisionId?: string | null) {
  const current = await getLatestTimelineRevision(projectId);
  // Browser storage is only a display hint. Never let an old tab replace the
  // server-owned pointer merely because its cached revision still exists.
  if (current && current.origin === "manual" && isUntouchedManualRoot(current)) {
    // A project may have opened Manual before its first automatic render. In
    // that case the durable pointer is a deliberately empty manual root, while
    // the later verified CutVersion owns the real editable structure. Prefer
    // the newest ready automatic cut only for this exact untouched state; any
    // user-authored clip keeps the existing manual pointer authoritative.
    const latestAutomaticCut = (await listCutVersions(projectId))
      .filter((cut) => cut.state === "ready" && cut.origin === "automatic" && cut.timelineRevisionId !== current.id)
      .sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt))[0];
    if (latestAutomaticCut) {
      const manualRevisionId = await branchManualTimelineWorkspace(projectId, latestAutomaticCut.timelineRevisionId);
      return getTimelineRevision(manualRevisionId);
    }
  }
  if (current && (current.origin === "manual" || current.origin === "legacy_migration")) return current;
  if (current) {
    // The authoritative pointer can still be an automatic/projector snapshot
    // when the user enters Manual directly. Branch it before exposing any
    // editing controls so the first command cannot mutate or masquerade as
    // the automatic result.
    const manualRevisionId = await branchManualTimelineWorkspace(projectId, current.id);
    return getTimelineRevision(manualRevisionId);
  }
  void requestedRevisionId;
  const rootRevisionId = await ensureManualTimelineWorkspace(projectId);
  return getTimelineRevision(rootRevisionId);
}

function isUntouchedManualRoot(revision: TimelineRevision) {
  return revision.parentRevisionId === null
    && revision.sequence === 0
    && revision.timeline.tracks.every((track) => track.clips.length === 0);
}

export async function projectAssembly(projectId: string, revisionId: string, idempotencyKey: string, baseTimelineRevisionId?: string) {
  return postJson<{ projectionId: string; timelineRevisionId: string; replayed: boolean }>(`/api/video/editing/projects/${projectPath(projectId)}/assembly-revisions/${encodeURIComponent(revisionId)}/project`, { idempotencyKey, baseTimelineRevisionId });
}

export async function createRenderJob(projectId: string, timelineRevisionId: string, idempotencyKey: string) {
  return postJson<RenderJob>(`/api/video/editing/projects/${projectPath(projectId)}/render-jobs`, { timelineRevisionId, idempotencyKey, profile: { width: 1080, height: 1920, audioTrackCount: 1 } });
}

/** User-authored export. Automatic orchestration must keep using its Harness-owned render path. */
export async function createManualRenderJob(projectId: string, timelineRevisionId: string, idempotencyKey: string, profile: Readonly<{ width: number; height: number; audioTrackCount: number }> = { width: 1080, height: 1920, audioTrackCount: 1 }) {
  return postJson<RenderJob>(`/api/video/editing/projects/${projectPath(projectId)}/manual-render-jobs`, { timelineRevisionId, idempotencyKey, profile });
}

export async function getRenderJob(projectId: string, jobId: string) {
  return requestJson<RenderJob>(`/api/video/editing/projects/${projectPath(projectId)}/render-jobs/${encodeURIComponent(jobId)}`);
}

export async function listRenderJobs(projectId: string, scope?: "manual" | "workspace") {
  return (await requestJson<{ renderJobs?: readonly RenderJob[] }>(`/api/video/editing/projects/${projectPath(projectId)}/render-jobs${scope ? `?scope=${scope}` : ""}`)).renderJobs || [];
}

export function renderOutputUrl(projectId: string, jobId: string) {
  return `/api/video/editing/projects/${encodeURIComponent(projectId)}/render-jobs/${encodeURIComponent(jobId)}/output`;
}

export function renderOutputTicketUrl(projectId: string, jobId: string) {
  return `${renderOutputUrl(projectId, jobId)}-ticket`;
}

export async function resolveRenderOutputPlaybackUrl(projectId: string, jobId: string) {
  const issued = await requestJson<{ ticket?: string; expiresAt?: number }>(renderOutputTicketUrl(projectId, jobId));
  if (!issued.ticket || typeof issued.ticket !== "string") throw new EditingApiError("后端未返回有效的成片播放凭证", 502);
  if (!Number.isSafeInteger(issued.expiresAt) || issued.expiresAt! <= Date.now()) throw new EditingApiError("后端返回的成片播放凭证有效期无效", 502);
  return { url: `${renderOutputUrl(projectId, jobId)}?ticket=${encodeURIComponent(issued.ticket)}`, expiresAt: issued.expiresAt! } as const;
}

export async function readScriptFile(projectId: string, file: File) {
  const form = new FormData();
  form.set("file", file);
  const response = await authFetch(`/api/video/editing/projects/${projectPath(projectId)}/visual-execution-scripts`, {
    method: "POST",
    cache: "no-store",
    body: form,
  });
  const payload = await response.json().catch(() => ({})) as EditingApiErrorPayload & { text?: string };
  if (!response.ok) {
    throw new EditingApiError(payload.error || `脚本读取失败（${response.status}）`, response.status, payload.code || null, payload.requestId || response.headers.get("x-request-id"));
  }
  if (typeof payload.text !== "string" || !payload.text.trim()) throw new EditingApiError("脚本文件未提取到可用文字", 422, "script_empty");
  return payload.text;
}

export function digestSha256(value: ArrayBuffer | ArrayBufferView) {
  const bytes = value instanceof ArrayBuffer
    ? new Uint8Array(value)
    : new Uint8Array(value.buffer as ArrayBuffer, value.byteOffset, value.byteLength);
  return crypto.subtle.digest("SHA-256", bytes).then((digest) => Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join(""));
}

function bytesToBase64(bytes: Uint8Array) {
  let binary = "";
  const block = 0x8000;
  for (let index = 0; index < bytes.length; index += block) binary += String.fromCharCode(...bytes.subarray(index, index + block));
  return btoa(binary);
}
