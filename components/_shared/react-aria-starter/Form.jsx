import React from "react";
"use client";
import { Form as RACForm } from "react-aria-components/Form";
import { Label as RACLabel } from "react-aria-components/Label";
import { FieldError as RACFieldError } from "react-aria-components/FieldError";
import { Button } from "react-aria-components/Button";
import "./Form.css";
import { Text } from "./Content";
export function Form(props) {
  return <RACForm {...props} />;
}
export function Label(props) {
  return <RACLabel {...props} />;
}
export function FieldError(props) {
  return <RACFieldError {...props} />;
}
export function Description(props) {
  return <Text slot="description" className="field-description" {...props} />;
}
export function FieldButton(props) {
  return <Button {...props} className="field-Button" />;
}
