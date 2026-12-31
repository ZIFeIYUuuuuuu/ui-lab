import React from "react";
"use client";
import {
  CheckboxGroup as AriaCheckboxGroup
} from "react-aria-components/CheckboxGroup";
import { Label, FieldError, Description } from "./Form";
import "./CheckboxGroup.css";
export function CheckboxGroup({
  label,
  description,
  errorMessage,
  children,
  orientation = "vertical",
  ...props
}) {
  return <AriaCheckboxGroup {...props} data-orientation={orientation}>
      {label && <Label>{label}</Label>}
      <div className="checkbox-items">{children}</div>
      {description && <Description>{description}</Description>}
      <FieldError>{errorMessage}</FieldError>
    </AriaCheckboxGroup>;
}
