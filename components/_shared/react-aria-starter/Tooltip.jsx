import React from "react";
"use client";
import {
  OverlayArrow,
  Tooltip as AriaTooltip,
  TooltipTrigger as AriaTooltipTrigger
} from "react-aria-components/Tooltip";
import "./Tooltip.css";
export function Tooltip({ children, ...props }) {
  return <AriaTooltip {...props}>
      <OverlayArrow>
        <svg width={8} height={8} viewBox="0 0 8 8">
          <path d="M0 0 L4 4 L8 0" />
        </svg>
      </OverlayArrow>
      {children}
    </AriaTooltip>;
}
export function TooltipTrigger(props) {
  return <AriaTooltipTrigger {...props} />;
}
