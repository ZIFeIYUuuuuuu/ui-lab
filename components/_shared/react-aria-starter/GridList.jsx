import React from "react";
"use client";
import {
  Button,
  GridList as AriaGridList,
  GridListItem as AriaGridListItem,
  GridListLoadMoreItem as AriaGridListLoadMoreItem,
  Text,
  GridListSection,
  GridListHeader
} from "react-aria-components/GridList";
import { Checkbox } from "./Checkbox";
import { GripVertical } from "lucide-react";
import { ProgressCircle } from "./ProgressCircle";
import "./GridList.css";
export function GridList({ children, layout = "grid", ...props }) {
  return <AriaGridList {...props} layout={layout}>
      {children}
    </AriaGridList>;
}
export function GridListItem({
  children,
  ...props
}) {
  let textValue = typeof children === "string" ? children : void 0;
  return <AriaGridListItem textValue={textValue} {...props}>
      {({ selectionMode, selectionBehavior, allowsDragging }) => <>
          {
    /* Add elements for drag and drop and selection. */
  }
          {allowsDragging && <Button slot="drag">
              <GripVertical size={16} />
            </Button>}
          {selectionMode === "multiple" && selectionBehavior === "toggle" && <Checkbox slot="selection" />}
          {children}
        </>}
    </AriaGridListItem>;
}
export function GridListLoadMoreItem(props) {
  return <AriaGridListLoadMoreItem {...props}>
      <ProgressCircle isIndeterminate aria-label="Loading more..." />
    </AriaGridListLoadMoreItem>;
}
export { GridListSection, GridListHeader, Text };
