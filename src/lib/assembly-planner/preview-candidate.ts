export const PREVIEW_CANDIDATE_PREFIX = "preview:";

export function previewCandidateId(requirementId: string, visualInventorySpanId: string) {
  return `${PREVIEW_CANDIDATE_PREFIX}${requirementId}:${visualInventorySpanId}`;
}

export function parsePreviewCandidateId(candidateId: string) {
  if (!candidateId.startsWith(PREVIEW_CANDIDATE_PREFIX)) return null;
  const value = candidateId.slice(PREVIEW_CANDIDATE_PREFIX.length);
  const separator = value.indexOf(":");
  if (separator <= 0 || separator === value.length - 1) return null;
  const requirementId = value.slice(0, separator).trim();
  const visualInventorySpanId = value.slice(separator + 1).trim();
  return requirementId && visualInventorySpanId ? { requirementId, visualInventorySpanId } : null;
}
