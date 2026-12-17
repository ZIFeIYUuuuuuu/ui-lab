import React from "react";
import { Tooltip as Base } from "@base-ui/react/tooltip";
export const Tooltip = Base.Root;
export const TooltipTrigger = Base.Trigger;
export function TooltipContent({ side, ...props }) {
  return (
    <Base.Portal>
      <Base.Positioner side={side} sideOffset={5}>
        <Base.Popup {...props} />
      </Base.Positioner>
    </Base.Portal>
  );
}
