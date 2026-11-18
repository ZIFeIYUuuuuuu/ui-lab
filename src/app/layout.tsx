import type { Metadata } from "next";
import "@xyflow/react/dist/style.css";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { StaleDeploymentGuard } from "@/components/moyag/StaleDeploymentGuard";
import { HomeOpening } from "@/components/moyag/home-opening";
import { GlassPointerField } from "@/components/moyag/fx/GlassPointerField";

export const metadata: Metadata = {
  title: "MOYAG · 本土化 AI 设计 Agent",
  description:
    "MOYAG — 面向外贸企业和跨境电商的 AI 视觉 Agent，从产品资料生成主图、场景图、卖点图、短视频脚本等多类营销素材与方案。",
  keywords: ["MOYAG", "视觉Agent", "AI设计", "外贸", "跨境电商", "产品主图", "短视频脚本"],
  icons: {
    icon: "/logo.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body
        className="antialiased bg-background text-foreground"
      >
        <HomeOpening />
        <ThemeProvider>{children}</ThemeProvider>
        <Toaster />
        <StaleDeploymentGuard />
        <GlassPointerField />
      </body>
    </html>
  );
}
