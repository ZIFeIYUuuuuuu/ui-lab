"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { ThemeProvider } from "next-themes";
import { LocalAgentProvider } from "@/components/agent/provider";
import { TooltipProvider } from "@ui-lab/ui/tooltip";

export function WorkspaceProviders({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/component-preview/frame/")) return children;
  return (
    <ThemeProvider defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
      <TooltipProvider><LocalAgentProvider>{children}</LocalAgentProvider></TooltipProvider>
    </ThemeProvider>
  );
}
