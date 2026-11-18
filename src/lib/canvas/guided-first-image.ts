/**
 * State machine for the guided "make your first image" checklist.
 *
 * It only ever observes. Every transition is driven by something the user or the real
 * generation pipeline already did — nothing here sends a request or fills the composer.
 * The confirm gate is a deliberate one-click action in the chat panel; it only appears
 * after the server has registered a plan, and the guide teaches it rather than routing
 * around it.
 *
 * This is also why the earlier canvas tour refused to cover first-image guidance at all:
 * coupling a tour to credits, failures and latency was the risk. Observing instead of
 * driving is what removes it — a pipeline failure can only ever change the wording on a
 * card, never block the user.
 */

export type GuidedStep = "describe" | "confirm" | "wait" | "done";

export const GUIDED_STORAGE_KEY = "moyag:canvas-first-image";
export const GUIDED_VERSION = "1";

/**
 * Start (or replay) the flow. Lives here rather than in the overlay component so the Dock,
 * the skills empty state and the help modal can dispatch it without importing the whole
 * overlay for one string — same reasoning as TOUR_RESTART_EVENT in tour-state.ts.
 */
export const GUIDED_START_EVENT = "moyag:canvas-guided-start";

/** Waiting this long without an image is normal for heavier jobs; say so instead of looking stuck. */
export const GUIDED_SLOW_MS = 90_000;

export const NOTICE_FAILED = "失败了也没关系，直接重试或者换个说法";
export const NOTICE_SLOW = "还在生成，可能要等一会儿";

export interface GuidedState {
  step: GuidedStep;
  /** Soft line under the checklist; null when there is nothing to say. */
  notice: string | null;
  /** The login prompt is up: hide the pulse ring and stop nagging until it closes. */
  paused: boolean;
  /**
   * Whether a plan ever waited for confirmation in this run.
   *
   * The composer has three modes: Agent plans first and waits for the user to click
   * 「确认生成」; 图像 and 视频 generate on send. So the confirm step is conditional — and when it never happened,
   * ticking it off would be a lie. The checklist reads this to show it as "not needed"
   * instead of done.
   */
  sawConfirmGate: boolean;
  /**
   * How it ended, null while running. "dismissed" is "not now" — no flag is written and the
   * manual entry still works. "completed" is the only outcome that spends the invitation.
   */
  closed: "dismissed" | "completed" | null;
}

/**
 * Note what is NOT here: no counts, no baselines, no "how many images does the canvas have".
 * The host owns that and only reports facts it has already decided — `image-added` means
 * "a new element just landed", not "there are N images". Feeding raw counts in made the
 * checklist self-complete the moment it opened on any canvas that already had work on it.
 */
export type GuidedEvent =
  | { type: "user-message" }
  | { type: "confirm-gate"; present: boolean }
  | { type: "generating"; active: boolean }
  | { type: "image-added" }
  | { type: "failed" }
  | { type: "slow" }
  | { type: "login-prompt"; open: boolean }
  | { type: "dismiss" }
  | { type: "complete" }
  | { type: "restart" };

export function initialGuidedState(): GuidedState {
  return { step: "describe", notice: null, paused: false, sawConfirmGate: false, closed: null };
}

export function guidedReducer(state: GuidedState, event: GuidedEvent): GuidedState {
  // Before the closed short-circuit: the manual entry is permanent, so replaying a finished
  // run has to be possible. Without this the second visit mounts a frozen card whose ✕ does
  // nothing (dismiss is swallowed, state is identical, React never re-renders).
  if (event.type === "restart") return initialGuidedState();
  if (state.closed) return state;

  switch (event.type) {
    case "dismiss":
      return { ...state, closed: "dismissed" };

    case "complete":
      return { ...state, closed: "completed" };

    case "login-prompt":
      // Returning the same object when nothing changed keeps React from re-rendering.
      return state.paused === event.open ? state : { ...state, paused: event.open };

    case "user-message":
      // Only the first message moves on; later ones are amendments within the same round.
      return state.step === "describe" ? { ...state, step: "wait", notice: null } : state;

    case "confirm-gate":
      // Only the appearance of a plan matters. Its disappearance does not mean the user
      // confirmed — replying with an edit clears it too (the hint renders on
      // `pendingPlan && !sending`), so leaving on that signal would bounce the checklist
      // back and forth while the AI merely revises. Generation starting is the real exit.
      return event.present && state.step === "wait"
        ? { ...state, step: "confirm", notice: null, sawConfirmGate: true }
        : state;

    case "generating":
      return event.active && state.step === "confirm"
        ? { ...state, step: "wait", notice: null }
        : state;

    case "image-added":
      // Only counts once the user has actually asked for something. Dragging a local file
      // onto the canvas during step 1 is not the success this flow is teaching.
      return state.step === "wait" || state.step === "confirm"
        ? { ...state, step: "done", notice: null }
        : state;

    case "failed":
      return state.step === "done" ? state : { ...state, notice: NOTICE_FAILED };

    case "slow":
      return state.step === "wait" || state.step === "confirm"
        ? { ...state, notice: NOTICE_SLOW }
        : state;
  }
}

/** Whether the invitations (tour last card, skills chip) should still be offered. */
export function guidedInviteAvailable(canvasImageCount: number, seenVersion: string | null): boolean {
  return seenVersion !== GUIDED_VERSION && canvasImageCount === 0;
}
