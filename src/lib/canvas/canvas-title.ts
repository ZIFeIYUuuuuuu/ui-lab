/** Timestamp fallback for canvases whose project has no usable name. */

/**
 * Format an ISO timestamp as "16:30, 2026/8/9" — local timezone, 24-hour clock,
 * month/day not zero-padded.
 *
 * Returns an empty string when the input is missing or unparseable so the caller can
 * choose its own fallback. Never returns a truthy value like "Invalid Date": the header treats any
 * truthy result as a valid title and would render the garbage instead of falling back.
 */
export function formatCanvasCreatedAt(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}, ${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;
}
