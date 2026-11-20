import type { Metadata } from "next";
import type { ReactNode } from "react";
import { WorkspaceShell } from "@/components/workspace/shell";
import { WorkspaceProviders } from "@/components/workspace/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "UI Lab", template: "%s · UI Lab" },
  description: "A design workspace for frontend projects.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <WorkspaceProviders>
          <WorkspaceShell>{children}</WorkspaceShell>
        </WorkspaceProviders>
      </body>
    </html>
  );
}
