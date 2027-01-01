import React from "react";
"use client";
import {
  Button,
  Collection,
  Column as AriaColumn,
  Row as AriaRow,
  Table as AriaTable,
  TableHeader as AriaTableHeader,
  useTableOptions,
  TableBody as AriaTableBody,
  Cell as AriaCell,
  ColumnResizer,
  TableLoadMoreItem as AriaTableLoadMoreItem,
  TableFooter as AriaTableFooter
} from "react-aria-components/Table";
import { Group } from "react-aria-components/Group";
import { composeRenderProps } from "react-aria-components/composeRenderProps";
import { Checkbox } from "./Checkbox";
import { ProgressCircle } from "./ProgressCircle";
import { ChevronUp, ChevronDown, GripVertical, ChevronRight } from "lucide-react";
import "./Table.css";
export function Table(props) {
  return <AriaTable {...props} />;
}
export function Column(props) {
  return <AriaColumn {...props} className="react-aria-Column button-base">
      {({ allowsSorting, sortDirection }) => <div className="column-header">
          <Group role="presentation" tabIndex={-1} className="column-name">
            {props.children}
          </Group>
          {allowsSorting && <span aria-hidden="true" className="sort-indicator">
              {sortDirection === "ascending" ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </span>}
          {props.allowsResizing && <ColumnResizer />}
        </div>}
    </AriaColumn>;
}
export function TableHeader({ columns, children, ...otherProps }) {
  let { selectionBehavior, selectionMode, allowsDragging } = useTableOptions();
  return <AriaTableHeader {...otherProps}>
      {
    /* Add extra columns for drag and drop and selection. */
  }
      {allowsDragging && <AriaColumn
    width={20}
    minWidth={20}
    style={{ width: 20 }}
    className="react-aria-Column button-base"
  />}
      {selectionBehavior === "toggle" && <AriaColumn
    width={32}
    minWidth={32}
    style={{ width: 32 }}
    focusMode="child"
    allowsArrowNavigation
    className="react-aria-Column button-base"
  >
          {selectionMode === "multiple" && <Checkbox slot="selection" />}
        </AriaColumn>}
      <Collection items={columns}>{children}</Collection>
    </AriaTableHeader>;
}
export function Row({ id, columns, children, ...otherProps }) {
  let { selectionBehavior, allowsDragging } = useTableOptions();
  return <AriaRow id={id} {...otherProps}>
      {allowsDragging && <Cell>
          <Button slot="drag" className="drag-button">
            <GripVertical />
          </Button>
        </Cell>}
      {selectionBehavior === "toggle" && <Cell
    focusMode="child"
    allowsArrowNavigation
  >
          <Checkbox slot="selection" />
        </Cell>}
      <Collection items={columns}>{children}</Collection>
    </AriaRow>;
}
export function TableBody(props) {
  return <AriaTableBody {...props} />;
}
export function TableFooter(props) {
  return <AriaTableFooter {...props} />;
}
export function Cell(props) {
  return <AriaCell {...props}>
      {composeRenderProps(props.children, (children, { hasChildItems, isTreeColumn }) => <>
          {isTreeColumn && hasChildItems && <Button slot="chevron">
              <ChevronRight />
            </Button>}
          {children}
        </>)}
    </AriaCell>;
}
export function TableLoadMoreItem(props) {
  return <AriaTableLoadMoreItem {...props}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
        <ProgressCircle isIndeterminate aria-label="Loading more..." />
      </div>
    </AriaTableLoadMoreItem>;
}
