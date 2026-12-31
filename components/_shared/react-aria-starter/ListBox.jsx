import React from "react";
"use client";
import {
  ListBox as AriaListBox,
  ListBoxItem as AriaListBoxItem,
  ListBoxSection as AriaListBoxSection,
  ListBoxLoadMoreItem as AriaListBoxLoadMoreItem,
  Header
} from "react-aria-components/ListBox";
import { composeRenderProps } from "react-aria-components/composeRenderProps";
import { Check } from "lucide-react";
import { Text } from "./Content";
import { ProgressCircle } from "./ProgressCircle";
import "./ListBox.css";
export function ListBox({ children, ...props }) {
  return <AriaListBox {...props}>{children}</AriaListBox>;
}
export function ListBoxItem(props) {
  let textValue = props.textValue || (typeof props.children === "string" ? props.children : void 0);
  return <AriaListBoxItem {...props} textValue={textValue}>
      {composeRenderProps(
    props.children,
    (children) => typeof children === "string" ? <Text slot="label">{children}</Text> : children
  )}
    </AriaListBoxItem>;
}
export function ListBoxSection(props) {
  return <AriaListBoxSection {...props} />;
}
export function ListBoxLoadMoreItem(props) {
  return <AriaListBoxLoadMoreItem {...props}>
      <ProgressCircle isIndeterminate aria-label="Loading more..." />
    </AriaListBoxLoadMoreItem>;
}
export function DropdownListBox(props) {
  return <AriaListBox {...props} className="dropdown-listbox" />;
}
export function DropdownItem(props) {
  let textValue = props.textValue || (typeof props.children === "string" ? props.children : void 0);
  return <ListBoxItem {...props} textValue={textValue} className="dropdown-item">
      {composeRenderProps(props.children, (children, { isSelected }) => <>
          {isSelected && <Check />}
          {typeof children === "string" ? <Text slot="label">{children}</Text> : children}
        </>)}
    </ListBoxItem>;
}
export { Text, Header };
