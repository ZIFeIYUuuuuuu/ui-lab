export function normalizeComponentType(slug: string, category: string) {
  if (/(?:^|-)alert-dialog$/.test(slug)) return "dialog";
  if (/(?:^|-)modal$/.test(slug)) return "dialog";
  if (/(?:^|-)sheet$/.test(slug)) return "drawer";
  if (slug === "preview-card") return "hover-card";
  const recognized = /(?:^|-)(command-menu|navigation-menu|context-menu|dropdown-menu|hover-card|checkbox-group|radio-group|toggle-group|progress-bar|card|button|drawer|popover|dialog|tooltip|switch|checkbox|accordion|tabs|slider|carousel|table|chart|calendar|toast|input|textarea|select|badge)$/;
  return recognized.exec(slug)?.[1] ?? (slug || category);
}
