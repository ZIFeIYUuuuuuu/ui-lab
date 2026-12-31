import React from "react";
"use client";
import {
  ComboBox as AriaComboBox,
  ComboBoxValue,
  Input
} from "react-aria-components/ComboBox";
import { Label, FieldError, FieldButton, Description } from "./Form";
import { DropdownItem, DropdownListBox } from "./ListBox";
import { Popover } from "./Popover";
import { ChevronDown } from "lucide-react";
import "./ComboBox.css";
export function ComboBox({
  label,
  description,
  errorMessage,
  children,
  placeholder,
  ...props
}) {
  return <AriaComboBox {...props}>
      {label && <Label>{label}</Label>}
      <div className="combobox-field">
        <Input className="react-aria-Input inset" placeholder={placeholder} />
        <FieldButton>
          <ChevronDown />
        </FieldButton>
      </div>
      {props.selectionMode === "multiple" && <ComboBoxValue placeholder="No items selected" />}
      {description && <Description>{description}</Description>}
      <FieldError>{errorMessage}</FieldError>
      <Popover hideArrow className="combobox-popover">
        <ComboBoxListBox>{children}</ComboBoxListBox>
      </Popover>
    </AriaComboBox>;
}
export function ComboBoxListBox(props) {
  return <DropdownListBox {...props} />;
}
export function ComboBoxItem(props) {
  return <DropdownItem {...props} />;
}
