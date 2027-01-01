import React from "react";
"use client";
import {
  RadioGroup as AriaRadioGroup,
  RadioField,
  RadioButton
} from "react-aria-components/RadioGroup";
import { composeRenderProps } from "react-aria-components/composeRenderProps";
import { Label, FieldError, Description } from "./Form";
import "./RadioGroup.css";
import "./utilities.css";
export function RadioGroup({
  label,
  description,
  errorMessage,
  children,
  ...props
}) {
  return <AriaRadioGroup {...props}>
      <Label>{label}</Label>
      <div className="radio-items">{children}</div>
      {description && <Description>{description}</Description>}
      <FieldError>{errorMessage}</FieldError>
    </AriaRadioGroup>;
}
export function Radio(props) {
  return <RadioField {...props}>
      <RadioButton>
        {composeRenderProps(props.children, (children) => <>
            <div className="indicator" />
            {children}
          </>)}
      </RadioButton>
      {props.description && <Description>{props.description}</Description>}
    </RadioField>;
}
