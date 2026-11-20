"use client";

import type { ReactNode } from "react";
import { ThemeProvider } from "next-themes";
import { LocalAgentProvider } from "@/components/agent/provider";
import { TooltipProvider } from "@ui-lab/ui/tooltip";

export function WorkspaceProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
      <TooltipProvider><LocalAgentProvider>{children}</LocalAgentProvider></TooltipProvider>
    </ThemeProvider>
  );
}
