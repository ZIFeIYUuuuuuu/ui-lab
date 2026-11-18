/**
 * First-session nav pinning.
 *
 * The top nav is pulled out of flow and only slides in when the pointer touches the top
 * 6px of the screen (app-shell). That is a fine affordance once you know it exists and an
 * invisible one before that — a first-time user can sit on the canvas and never learn the
 * other tabs are there. So: keep it on screen until the user has either been told what it
 * is (the home tour covers it) or shown they can already move around on their own.
 */

import { readSeen, type StorageLike } from "./tour-storage";

export const VISITED_VIEWS_KEY = "moyag:visited-views";

/**
 * Declared here rather than in surfaces.ts because app-shell needs it to decide pinning and
 * must not import the surface registry (and through it every tour's copy) to read one key.
 * surfaces.ts imports it back, so there is still exactly one definition.
 */
export const HOME_TOUR_KEY = "moyag:home-tour";

/** Two distinct views is the smallest evidence that someone can already navigate. */
export const NAV_PIN_VISIT_THRESHOLD = 2;

/**
 * Any of these means this browser has used MOYAG before. Checked because both other
 * signals are new keys: without this every existing user would start at zero visits with
 * an unseen home tour, i.e. every existing user would get the nav pinned.
 */
const PRIOR_USE_KEYS = [
  "moyag:canvas-tour",
  "moyag:ai-label-consent",
  "moyag:canvas-toolbar-pos",
  "moyag:video-studio-mode",
];

export function looksLikeReturningUser(storage: StorageLike | null): boolean {
  return PRIOR_USE_KEYS.some((key) => readSeen(key, storage) !== null);
}

export interface NavPinInput {
  homeTourSeen: boolean;
  visitedViewCount: number;
  returningUser: boolean;
}

/** true = keep the nav visible. */
export function decideNavPin(input: NavPinInput): boolean {
  if (input.returningUser || input.homeTourSeen) return false;
  return input.visitedViewCount < NAV_PIN_VISIT_THRESHOLD;
}

/** Returns the same array when nothing changed, so React can skip the re-render. */
export function addVisitedView(visited: string[], view: string): string[] {
  return visited.includes(view) ? visited : [...visited, view];
}

/** Tolerates anything: a hand-edited or truncated value must not white-screen the shell. */
export function parseVisitedViews(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}
