export type Transition = readonly [from: string, event: string, to: string];

export type InteractionRecipe = {
  id: string;
  name: string;
  componentType: string;
  goal: string;
  userAction: string;
  trigger: string;
  machine: { initial: string; transitions: readonly Transition[] };
  visualChange: string;
  spatialRelationship: string;
  motion: {
    type: "none" | "transition" | "keyframes" | "spring" | "gesture" | "timer" | "stagger" | "shared-layout";
    durationMs: { enter: number | null; exit: number | null; cycle?: number };
    easing: string | null;
    spring: { stiffness: number; damping: number; mass?: number } | null;
  };
  enter: string;
  exit: string;
  interruptibility: string;
  keyboard: string;
  touch: string;
  reducedMotion: string;
  accessibility: string;
  applicability: string;
  unsuitable: string;
  tradeOffs: string;
  principleId: string;
  patternId: string;
  implementation: { componentId: string; sourceFiles: readonly string[]; previewPath: string } | null;
  acceptance: readonly string[];
  browserEvidence: { level: 2 | 3; tests: readonly string[] } | null;
  limitations: readonly string[];
};
