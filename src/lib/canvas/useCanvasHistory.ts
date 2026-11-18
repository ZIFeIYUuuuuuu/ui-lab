"use client";

/**
 * useCanvasHistory — undo/redo stack for canvas elements, connections, and viewport.
 *
 * Usage:
 *   const { push, undo, redo, canUndo, canRedo, current } = useCanvasHistory(initialState);
 *
 *   // After every mutation, push a snapshot:
 *   push({ elements: updatedElements, connections, viewport });
 *
 *   // Undo/redo returns the previous/next snapshot or null:
 *   const prev = undo();
 *   if (prev) applySnapshot(prev);
 */

import { useRef, useCallback, useState, useMemo } from "react";
import type { CanvasStateData } from "./types";

const MAX_HISTORY = 50;

export function useCanvasHistory(initial: CanvasStateData) {
  const undoStack = useRef<string[]>([]);  // JSON snapshots
  const redoStack = useRef<string[]>([]);
  const currentRef = useRef<string>(JSON.stringify(initial));
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const updateFlags = useCallback(() => {
    setCanUndo(undoStack.current.length > 0);
    setCanRedo(redoStack.current.length > 0);
  }, []);

  /** Push a new snapshot to the undo stack. Clears redo stack. */
  const push = useCallback((state: CanvasStateData) => {
    const json = JSON.stringify(state);

    // Skip if identical to current
    if (json === currentRef.current) return;

    undoStack.current.push(currentRef.current);
    if (undoStack.current.length > MAX_HISTORY) {
      undoStack.current.shift();
    }
    redoStack.current = [];
    currentRef.current = json;
    updateFlags();
  }, [updateFlags]);

  /** Undo: return the previous state, or null if nothing to undo. */
  const undo = useCallback((): CanvasStateData | null => {
    if (undoStack.current.length === 0) return null;

    redoStack.current.push(currentRef.current);
    const prev = undoStack.current.pop()!;
    currentRef.current = prev;
    updateFlags();

    try { return JSON.parse(prev); } catch { return null; }
  }, [updateFlags]);

  /** Redo: return the next state, or null if nothing to redo. */
  const redo = useCallback((): CanvasStateData | null => {
    if (redoStack.current.length === 0) return null;

    undoStack.current.push(currentRef.current);
    const next = redoStack.current.pop()!;
    currentRef.current = next;
    updateFlags();

    try { return JSON.parse(next); } catch { return null; }
  }, [updateFlags]);

  /** Get the current state. */
  const current = useMemo((): CanvasStateData => {
    try { return JSON.parse(currentRef.current); } catch { return initial; }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canUndo, canRedo, initial]);

  return { push, undo, redo, canUndo, canRedo, current };
}
