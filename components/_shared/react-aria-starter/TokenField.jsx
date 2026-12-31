import React from "react";
"use client";
import {
  TokenField as AriaTokenField,
  TokenInput as AriaTokenInput,
  Token as AriaToken
} from "react-aria-components/TokenField";
import { Label, Description } from "./Form";
import "./TokenField.css";
export function TokenField({
  label,
  description,
  placeholder,
  inputRef,
  style,
  children,
  ...props
}) {
  return <AriaTokenField {...props}>
      {label && <Label>{label}</Label>}
      <AriaTokenInput
    ref={inputRef}
    style={style}
    data-placeholder={placeholder}
    className="react-aria-TokenInput inset"
  >
        {children}
      </AriaTokenInput>
      {description && <Description>{description}</Description>}
    </AriaTokenField>;
}
export function Token(props) {
  return <AriaToken {...props} />;
}
