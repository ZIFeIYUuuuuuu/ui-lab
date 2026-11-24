export type MotionPolicy = "AUTO" | "HOVER" | "INTERACTIVE" | "ONCE" | "STATIC";

const policies: Partial<Record<string, MotionPolicy>> = {
  "ui-lab/shared-hoverfill": "HOVER", "ui-lab/press-hold": "INTERACTIVE", "ui-lab/adaptive-empty": "INTERACTIVE",
  "ui-lab/origin-popover": "INTERACTIVE", "ui-lab/asymmetric-list": "INTERACTIVE", "ui-lab/layered-toast": "INTERACTIVE",
  "magic-ui/animated-beam": "AUTO",
  "magic-ui/dock": "HOVER", "motion-primitives/morphing-dialog": "INTERACTIVE",
  "react-bits/decrypted-text": "HOVER", "react-bits/elastic-slider": "INTERACTIVE",
  "react-bits/blur-text": "ONCE", "react-bits/threads": "AUTO",
  "aceternity-ui/3d-card-effect": "HOVER", "aceternity-ui/spotlight": "ONCE",
  "animate-ui/accordion": "INTERACTIVE", "base-ui/meter": "INTERACTIVE",
  "magic-ui/animated-circular-progress-bar": "INTERACTIVE", "magic-ui/blur-fade": "ONCE",
  "magic-ui/animated-gradient-text": "AUTO", "magic-ui/border-beam": "AUTO", "magic-ui/marquee": "AUTO",
  "magic-ui/animated-shiny-text": "AUTO", "magic-ui/aurora-text": "AUTO",
  "motion-primitives/magnetic": "HOVER", "magic-ui/magic-card": "HOVER", "motion-primitives/spotlight": "HOVER", "cult-ui/shift-card": "HOVER",
  "motion-primitives/animated-group": "ONCE", "motion-primitives/text-effect": "ONCE", "magic-ui/number-ticker": "ONCE",
  "base-ui/context-menu": "INTERACTIVE", "base-ui/menu": "INTERACTIVE", "base-ui/menubar": "INTERACTIVE",
  "base-ui/navigation-menu": "INTERACTIVE", "base-ui/preview-card": "INTERACTIVE", "base-ui/radio-group": "INTERACTIVE",
  "base-ui/select": "INTERACTIVE", "radix-ui/alert-dialog": "INTERACTIVE", "radix-ui/hover-card": "INTERACTIVE",
  "radix-ui/toast": "INTERACTIVE", "shadcn-ui/resizable": "INTERACTIVE",
  "shadcn-ui/checkbox": "INTERACTIVE", "shadcn-ui/breadcrumb": "INTERACTIVE",
  "base-ui/button": "INTERACTIVE", "base-ui/dialog": "INTERACTIVE", "base-ui/tooltip": "INTERACTIVE",
  "base-ui/accordion": "INTERACTIVE", "base-ui/checkbox": "INTERACTIVE", "base-ui/checkbox-group": "INTERACTIVE", "base-ui/collapsible": "INTERACTIVE",
  "base-ui/popover": "INTERACTIVE", "base-ui/progress": "INTERACTIVE", "base-ui/slider": "INTERACTIVE",
  "base-ui/switch": "INTERACTIVE", "base-ui/tabs": "INTERACTIVE", "base-ui/toggle": "INTERACTIVE",
  "radix-ui/dialog": "INTERACTIVE", "radix-ui/tabs": "INTERACTIVE", "radix-ui/tooltip": "INTERACTIVE",
  "shadcn-ui/dialog": "INTERACTIVE", "shadcn-ui/sheet": "INTERACTIVE", "ui-lab/drawer": "INTERACTIVE",
};

export const motionLabels: Record<MotionPolicy, string> = {
  AUTO: "自动播放", HOVER: "悬停互动", INTERACTIVE: "直接交互", ONCE: "入场一次", STATIC: "基础展示",
};

export function motionPolicy(id: string): MotionPolicy {
  return policies[id] ?? "STATIC";
}

export const onceIntervals: Record<string, number> = {
  "react-bits/blur-text": 1000, "aceternity-ui/spotlight": 1250,
  "magic-ui/blur-fade": 1300,
  "motion-primitives/animated-group": 1400,
  "motion-primitives/text-effect": 1700,
  "magic-ui/number-ticker": 3200,
};

export const maxAutomaticPreviews = 4;
