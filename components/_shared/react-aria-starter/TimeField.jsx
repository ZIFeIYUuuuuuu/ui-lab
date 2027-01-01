import React from "react";
"use client";
import {
  TimeField as AriaTimeField
} from "react-aria-components/TimeField";
import { Label, FieldError, Description } from "./Form";
import { DateInput, DateSegment } from "./DateField";
import "./TimeField.css";
export function TimeField({
  label,
  description,
  errorMessage,
  ...props
}) {
  return <AriaTimeField {...props}>
      <Label>{label}</Label>
      <DateInput>{(segment) => <DateSegment segment={segment} />}</DateInput>
      {description && <Description>{description}</Description>}
      <FieldError>{errorMessage}</FieldError>
    </AriaTimeField>;
}
