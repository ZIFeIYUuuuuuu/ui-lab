"use client";

import { AdaptiveEmpty, AsymmetricList, LayeredToast, OriginPopover, PressHold, SharedHoverFill, type Variant } from "./samples";
import type { ExperimentId } from "./catalog";

const implementations = {
  "shared-hoverfill": SharedHoverFill,
  "origin-popover": OriginPopover,
  "asymmetric-list": AsymmetricList,
  "adaptive-empty": AdaptiveEmpty,
  "press-hold": PressHold,
  "layered-toast": LayeredToast,
} satisfies Record<ExperimentId, React.ComponentType<{ variant: Variant }>>;

export function ExperimentPreview({ id, variant = "B" }: { id: ExperimentId; variant?: Variant }) {
  const Sample = implementations[id];
  return <Sample variant={variant} />;
}
