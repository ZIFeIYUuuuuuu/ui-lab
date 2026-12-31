import React from "react";
"use client";
import {
  ColorField as AriaColorField,
  Input
} from "react-aria-components/ColorField";
import { Label, FieldError, Description } from "./Form";
import "./ColorField.css";
export function ColorField({
  label,
  description,
  errorMessage,
  placeholder,
  ...props
}) {
  return <AriaColorField {...props}>
      {label && <Label>{label}</Label>}
      <Input className="react-aria-Input inset" placeholder={placeholder} />
      {description && <Description>{description}</Description>}
      <FieldError>{errorMessage}</FieldError>
    </AriaColorField>;
}
