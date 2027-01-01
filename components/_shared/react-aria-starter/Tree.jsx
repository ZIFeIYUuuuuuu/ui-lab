import React from "react";
"use client";
import {
  Button,
  Tree as AriaTree,
  TreeItem as AriaTreeItem,
  TreeItemContent as AriaTreeItemContent,
  TreeLoadMoreItem as AriaTreeLoadMoreItem,
  TreeSection as AriaTreeSection,
  TreeHeader as AriaTreeHeader
} from "react-aria-components/Tree";
import { ChevronRight, GripVertical } from "lucide-react";
import { Checkbox } from "./Checkbox";
import { ProgressCircle } from "./ProgressCircle";
import "./Tree.css";
export function Tree(props) {
  return <AriaTree {...props} />;
}
export function TreeItemContent(props) {
  return <AriaTreeItemContent>
      {({ selectionBehavior, selectionMode, allowsDragging }) => <>
          {allowsDragging && <Button slot="drag">
              <GripVertical size={16} />
            </Button>}
          {selectionBehavior === "toggle" && selectionMode !== "none" && <Checkbox slot="selection" />}
          <Button slot="chevron">
            <ChevronRight />
          </Button>
          {props.children}
        </>}
    </AriaTreeItemContent>;
}
export function TreeItem(props) {
  let textValue = typeof props.title === "string" ? props.title : "";
  return <AriaTreeItem textValue={textValue} {...props}>
      {props.title != null ? <>
          <TreeItemContent>{props.title}</TreeItemContent>
          {props.children}
        </> : props.children}
    </AriaTreeItem>;
}
export function TreeLoadMoreItem(props) {
  return <AriaTreeLoadMoreItem {...props}>
      <ProgressCircle isIndeterminate aria-label="Loading more..." />
    </AriaTreeLoadMoreItem>;
}
export function TreeSection(props) {
  return <AriaTreeSection {...props} />;
}
export function TreeHeader(props) {
  return <AriaTreeHeader {...props} />;
}
