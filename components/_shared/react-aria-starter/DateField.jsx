import React from "react";
"use client";
import {
  DateField as AriaDateField,
  DateInput as AriaDateInput,
  DateSegment as AriaDateSegment
} from "react-aria-components/DateField";
import { Label, FieldError, Description } from "./Form";
import "./DateField.css";
export function DateField({
  label,
  description,
  errorMessage,
  ...props
}) {
  return <AriaDateField {...props}>
      <Label>{label}</Label>
      <DateInput>{(segment) => <DateSegment segment={segment} />}</DateInput>
      {description && <Description>{description}</Description>}
      <FieldError>{errorMessage}</FieldError>
    </AriaDateField>;
}
export function DateSegment(props) {
  return <AriaDateSegment {...props} />;
}
export function DateInput(props) {
  return <AriaDateInput {...props} className="react-aria-DateInput inset" />;
}
