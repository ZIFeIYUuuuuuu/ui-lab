import React from "react";
"use client";
import {
  Select as AriaSelect,
  SelectValue
} from "react-aria-components/Select";
import { Button } from "./Button";
import { DropdownItem, DropdownListBox } from "./ListBox";
import { ChevronDown } from "lucide-react";
import { Popover } from "./Popover";
import { Label, FieldError, Description } from "./Form";
import "./Select.css";
export function Select({
  label,
  description,
  errorMessage,
  children,
  items,
  ...props
}) {
  return <AriaSelect {...props}>
      {label && <Label>{label}</Label>}
      <Button>
        <SelectValue />
        <ChevronDown />
      </Button>
      {description && <Description>{description}</Description>}
      <FieldError>{errorMessage}</FieldError>
      <Popover hideArrow className="select-popover">
        <SelectListBox items={items}>{children}</SelectListBox>
      </Popover>
    </AriaSelect>;
}
export function SelectListBox(props) {
  return <DropdownListBox {...props} />;
}
export function SelectItem(props) {
  return <DropdownItem {...props} />;
}
