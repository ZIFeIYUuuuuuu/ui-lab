import React from "react";
"use client";
import { Heading } from "react-aria-components/Dialog";
import {
  Sheet as RACSheet,
  SheetBackdrop,
  SheetContent,
  SheetOverlay
} from "react-aria-components/Sheet";
import "./Sheet.css";
export function Sheet({ children, ...props }) {
  let { snapPoints, preventDismissal } = props;
  return <SheetOverlay {...props} style={void 0}>
      {
    /* The backdrop fades in as the sheet slides up. When snap points are used, it stays hidden
     until the sheet is dragged past the last snap point. */
  }
      <SheetBackdrop
    swipeAnimation="sheet-backdrop"
    swipeAnimationRange={snapPoints ? { start: snapPoints.length - 1 } : void 0}
  />
      {
    /* overscrollPadding makes the sheet appear to continue past the edge of the screen when overscrolled.
     The scaleBack animation scales a parent sheet backward when a child sheet is opened on top of it. */
  }
      <RACSheet
    overscrollPadding={props.overscrollPadding ?? true}
    swipeAnimation={props.swipeAnimation}
    swipeAnimationRange={props.swipeAnimationRange}
    stackAnimation="sheet-scale-back"
    style={props.style}
  >
        {!preventDismissal && <div className="sheet-handle" />}
        <SheetContent>{children}</SheetContent>
      </RACSheet>
    </SheetOverlay>;
}
export { Heading };
