/**
 * Kept in its own module so app-shell can listen for it without importing the overlay
 * component (and with it the whole portal/React tree) just to get one string.
 */

/** Fired when any surface's tour finishes or is skipped. detail: { surface }. */
export const TOUR_FINISHED_EVENT = "moyag:tour-finished";

export interface TourFinishedDetail {
  /** The finishing surface's storage key, e.g. "moyag:home-tour". */
  surface: string;
}
