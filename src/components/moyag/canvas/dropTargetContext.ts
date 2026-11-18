import { createContext, useContext } from "react";

export const DropTargetContext = createContext<string | null>(null);

export function useIsDropTarget(frameId: string): boolean {
  return useContext(DropTargetContext) === frameId;
}
