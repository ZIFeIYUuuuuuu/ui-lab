const TERMINAL_STATUSES = new Set(["succeeded", "failed", "cancelled", "error"]);
const ACTIVE_STATUSES = new Set(["submitted", "polling", "processing", "running", "queued"]);

export function isAutoVideoTerminalStatus(status: string) {
  return TERMINAL_STATUSES.has(status);
}

export function isAutoVideoVariantTerminalStatus(status: string, taskId?: string | null, errorMessage?: string | null) {
  return isAutoVideoTerminalStatus(status) || (status === "submitting" && !taskId && Boolean(errorMessage));
}

export function aggregateAutoVideoStatus(statuses: string[], fallback = "pending") {
  if (!statuses.length) return fallback;
  if (statuses.every((status) => status === "succeeded")) return "succeeded";
  if (statuses.includes("submitting")) return "submitting";
  if (statuses.some((status) => ACTIVE_STATUSES.has(status))) return "submitted";
  if (statuses.some((status) => ["failed", "cancelled", "error"].includes(status))) return "failed";
  if (statuses.includes("pending")) return "pending";
  return fallback;
}
