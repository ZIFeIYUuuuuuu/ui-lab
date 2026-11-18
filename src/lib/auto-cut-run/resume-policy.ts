const OPERATIONALLY_REMEDIABLE_BLOCKS = new Set([
  "auto_cut_blocked",
  "cloud_analysis_disabled",
  "media_tool_missing",
  "provider_billing_blocked",
  "provider_model_access_denied",
  "second_pass_candidate_credentials_missing",
  "script_candidate_matcher_credentials_missing",
  "subtitle_filter_unavailable",
  "visual_provider_credentials_missing",
]);

/**
 * Decide whether repeating the exact immutable Run can make progress without
 * merely buying the same deterministic work again. Input/coverage/invariant
 * failures need changed input or a code/data migration, while dependency and
 * retryable failures may safely keep the original Run identity.
 */
export function isAutoCutRunResumable(run: Readonly<{
  status: string;
  currentStage: string;
  failureCode?: string | null;
  leaseToken?: string | null;
  renderJobId?: string | null;
  providerCallBudget?: number | null;
  idempotencyKey?: string | null;
}>, options: Readonly<{ configuredProviderCallBudget?: number | null }> = {}) {
  if (run.currentStage === "awaiting_user_selection") return false;
  if (run.status === "queued" || run.status === "running" || run.status === "retryable_failed") return true;
  if (run.status === "blocked"
    && run.failureCode === "auto_cut_candidate_verification_incomplete"
    && isDshCreativeAutoCutRun(run)) return true;
  if (recoverableAutoCutProviderCallBudget(run, options.configuredProviderCallBudget) !== null) return true;
  return run.status === "blocked"
    && typeof run.failureCode === "string"
    && OPERATIONALLY_REMEDIABLE_BLOCKS.has(run.failureCode);
}

export function isDshCreativeAutoCutRun(run: Readonly<{ idempotencyKey?: string | null }>): boolean {
  return typeof run.idempotencyKey === "string" && run.idempotencyKey.startsWith("dsh-short-drama:");
}

/**
 * Candidate verification exhaustion is deterministic under the same ceiling,
 * but it becomes operationally recoverable when an operator explicitly raises
 * the configured ceiling. Keeping this calculation separate lets the service
 * update and requeue the same immutable Run in one compare-and-set.
 */
export function recoverableAutoCutProviderCallBudget(run: Readonly<{
  status: string;
  failureCode?: string | null;
  leaseToken?: string | null;
  providerCallBudget?: number | null;
}>, configuredProviderCallBudget: number | null | undefined): number | null {
  const current = run.providerCallBudget ?? 0;
  return run.status === "blocked"
    && run.failureCode === "auto_cut_candidate_verification_budget_exhausted"
    && !run.leaseToken
    && Number.isSafeInteger(configuredProviderCallBudget)
    && configuredProviderCallBudget! > current
    ? configuredProviderCallBudget!
    : null;
}
