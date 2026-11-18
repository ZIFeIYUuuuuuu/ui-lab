export const LIVE_POLL_FAST_INTERVAL_MS = 5_000;
export const LIVE_POLL_SLOW_INTERVAL_MS = 30_000;
export const LIVE_POLL_SLOW_AFTER_MS = 30 * 60 * 1_000;

export function livePollingSchedule(elapsedMs: number) {
  const slowed = Number.isFinite(elapsedMs) && elapsedMs >= LIVE_POLL_SLOW_AFTER_MS;
  return {
    intervalMs: slowed ? LIVE_POLL_SLOW_INTERVAL_MS : LIVE_POLL_FAST_INTERVAL_MS,
    slowed,
  } as const;
}
