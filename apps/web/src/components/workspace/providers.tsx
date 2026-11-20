"use client";

import type { ReactNode } from "react";
import { ThemeProvider } from "next-themes";
import { TooltipProvider } from "@ui-lab/ui/tooltip";

export function WorkspaceProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
      <TooltipProvider>{children}</TooltipProvider>
    </ThemeProvider>
  );
}
