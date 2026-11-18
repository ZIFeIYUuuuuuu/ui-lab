"use client";

import { createContext, useContext } from "react";

const MultiSelectionContext = createContext(false);

export const MultiSelectionProvider = MultiSelectionContext.Provider;

export function useMultiSelection() {
  return useContext(MultiSelectionContext);
}
