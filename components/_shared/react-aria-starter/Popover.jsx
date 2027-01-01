import React from "react";
"use client";
import {
  OverlayArrow,
  Popover as AriaPopover
} from "react-aria-components/Popover";
import clsx from "clsx";
import "./Popover.css";
export function Popover({ children, hideArrow, ...props }) {
  return <AriaPopover {...props} className={clsx("react-aria-Popover", props.className)}>
      {({ trigger }) => <>
          {!hideArrow && trigger !== "MenuTrigger" && trigger !== "SubmenuTrigger" && <OverlayArrow>
              <svg width={12} height={12} viewBox="0 0 12 12">
                <path d="M0 0 L6 6 L12 0" />
              </svg>
            </OverlayArrow>}
          {children}
        </>}
    </AriaPopover>;
}
