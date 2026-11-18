const MANUAL_REVISION_SELECTION_PREFIX = "moyag:video-studio-manual-revision:";

function selectionKey(projectId: string): string {
  return `${MANUAL_REVISION_SELECTION_PREFIX}${projectId}`;
}

export function readManualRevisionSelection(projectId: string): string | null {
  if (typeof window === "undefined" || !projectId.trim()) return null;
  try {
    const value = window.localStorage.getItem(selectionKey(projectId))?.trim();
    return value || null;
  } catch {
    return null;
  }
}

export function writeManualRevisionSelection(projectId: string, revisionId: string): void {
  if (typeof window === "undefined" || !projectId.trim()) return;
  const value = revisionId.trim();
  try {
    if (value) window.localStorage.setItem(selectionKey(projectId), value);
    else window.localStorage.removeItem(selectionKey(projectId));
  } catch {
    // The editor remains usable for the current session when storage is unavailable.
  }
}

export function clearManualRevisionSelection(projectId: string): void {
  if (typeof window === "undefined" || !projectId.trim()) return;
  try {
    window.localStorage.removeItem(selectionKey(projectId));
  } catch {
    // Best-effort cleanup only.
  }
}
