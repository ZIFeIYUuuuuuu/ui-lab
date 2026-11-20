// Suggested identifiers. Data and filters may also use additional string tags.
export const capabilityGroups = {
  pointer: ["mouse-tracking", "cursor-follow", "hover", "drag"],
  visual: ["spotlight", "glow", "gradient", "glass", "blur", "border-animation"],
  animation: ["spring", "fade", "scale", "slide", "layout-transition", "shared-element"],
  category: ["button", "card", "dialog", "drawer", "popover", "tooltip", "dropdown", "tabs",
    "input", "select", "navigation", "table", "form"],
} as const;
