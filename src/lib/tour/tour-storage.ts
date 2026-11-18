/**
 * Versioned "already seen" flags for every first-run tour surface, keyed by storage key.
 *
 * Split out of lib/canvas/tour-state.ts so surfaces other than the canvas reuse the exact
 * same semantics without dragging in canvas-specific gate inputs. tour-state.ts now
 * delegates here and keeps its old signatures, so existing callers are untouched.
 *
 * The value stored is the seen VERSION string, never a boolean: bumping a surface's
 * version is how existing users get shown materially rewritten content one more time.
 */

/** Only the three methods we use: easy to fake in tests, and no full Storage surface to satisfy. */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** localStorage in the browser; null on SSR or when blocked by policy (every entry below tolerates null). */
export function browserStorage(): StorageLike | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

/**
 * Read the seen version. Missing / empty / throwing all read as null (never seen).
 * Empty string MUST read as unseen: otherwise an empty value impersonates some version
 * and buries the tour permanently.
 */
export function readSeen(key: string, storage: StorageLike | null = browserStorage()): string | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(key);
    return raw ? raw : null;
  } catch {
    return null;
  }
}

/** Record that the current version was seen. Failures are silent — a full quota must not crash a tour. */
export function writeSeen(
  key: string,
  version: string,
  storage: StorageLike | null = browserStorage()
): void {
  try {
    storage?.setItem(key, version);
  } catch {
    // Not being able to store it just means one more viewing later. Not an error.
  }
}

/** Clear the flag (the "重看引导" entry). Silent on failure, same reasoning as writeSeen. */
export function clearSeen(key: string, storage: StorageLike | null = browserStorage()): void {
  try {
    storage?.removeItem(key);
  } catch {
    // Same as above.
  }
}

/**
 * Three states rather than a boolean: the overlay must tell "hold on" apart from "never
 * again" — wait keeps observing the DOM, hidden can stop observing for good.
 */
export type TourGate = "show" | "wait" | "hidden";

export interface SurfaceGateInput {
  /** Version already seen, null when never seen. */
  seenVersion: string | null;
  /** Version of the content this surface would show right now. */
  currentVersion: string;
  /**
   * Any reason to hold: a blocking dialog is on screen, the login prompt is open, or the
   * first step's anchor has not mounted yet (lazy views render a loading placeholder first).
   */
  blocked: boolean;
}

export function decideSurfaceGate(input: SurfaceGateInput): TourGate {
  // Seen wins first: never let a seen tour sit waiting for an appearance that must not happen.
  if (input.seenVersion === input.currentVersion) return "hidden";
  return input.blocked ? "wait" : "show";
}
