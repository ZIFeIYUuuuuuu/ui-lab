import React from "react";
"use client";
import {
  Input,
  TextField as AriaTextField,
  TextArea as AriaTextArea
} from "react-aria-components/TextField";
import { Label, FieldError, Description } from "./Form";
import "./TextField.css";
export function TextField({
  label,
  description,
  errorMessage,
  placeholder,
  inputRef,
  ...props
}) {
  return <AriaTextField {...props}>
      {label && <Label>{label}</Label>}
      <Input ref={inputRef} className="react-aria-Input inset" placeholder={placeholder} />
      {description && <Description>{description}</Description>}
      <FieldError>{errorMessage}</FieldError>
    </AriaTextField>;
}
export function TextArea({
  label,
  description,
  errorMessage,
  placeholder,
  inputRef,
  ...props
}) {
  return <AriaTextField {...props}>
      <Label>{label}</Label>
      <AriaTextArea
    ref={inputRef}
    className="react-aria-TextArea inset"
    placeholder={placeholder}
  />
      {description && <Description>{description}</Description>}
      <FieldError>{errorMessage}</FieldError>
    </AriaTextField>;
}
