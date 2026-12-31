import React from "react";
"use client";
import {
  Button,
  Tag as AriaTag,
  TagGroup as AriaTagGroup,
  TagList
} from "react-aria-components/TagGroup";
import { Description, Label } from "./Form";
import { Text } from "./Content";
import { X } from "lucide-react";
import "./TagGroup.css";
export function TagGroup({
  label,
  description,
  errorMessage,
  items,
  children,
  renderEmptyState,
  ...props
}) {
  return <AriaTagGroup {...props}>
      {label && <Label>{label}</Label>}
      <TagList items={items} renderEmptyState={renderEmptyState}>
        {children}
      </TagList>
      {description && <Description>{description}</Description>}
      {errorMessage && <Text slot="errorMessage">{errorMessage}</Text>}
    </AriaTagGroup>;
}
export function Tag({
  children,
  ...props
}) {
  let textValue = typeof children === "string" ? children : void 0;
  return <AriaTag textValue={textValue} {...props} className="react-aria-Tag button-base">
      {({ allowsRemoving }) => <>
          {children}
          {allowsRemoving && <Button slot="remove" className="remove-button">
              <X />
            </Button>}
        </>}
    </AriaTag>;
}
