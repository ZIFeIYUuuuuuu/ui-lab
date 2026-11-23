import type { Confidence, DesignToken, ProjectManifest } from "@ui-lab/contracts";

export const confidenceLabels: Record<Confidence, string> = {
  high: "高",
  medium: "中",
  low: "低",
};

export const dependencyLabels: Record<ProjectManifest["dependencies"][number]["category"], string> = {
  ui: "界面组件",
  animation: "动效",
  icons: "图标",
  styles: "样式",
  runtime: "运行时",
  development: "开发",
};

export const tokenLabels: Record<DesignToken["category"], string> = {
  color: "颜色",
  font: "字体",
  space: "间距",
  radius: "圆角",
  shadow: "阴影",
  other: "其他",
};

export function themeLabel(theme: string) {
  if (theme === "dark") return "深色";
  if (theme === "light") return "浅色";
  return theme;
}
