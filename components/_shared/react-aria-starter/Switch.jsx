import React from "react";
"use client";
import {
  SwitchField,
  SwitchButton
} from "react-aria-components/Switch";
import "./Switch.css";
import { Description, FieldError } from "./Form";
export function Switch({ children, description, errorMessage, ...props }) {
  return <SwitchField {...props}>
      <SwitchButton>
        {({ isSelected, isDisabled }) => <>
            <div className="track indicator">
              <div
    data-disabled={isDisabled || void 0}
    className={isSelected ? "handle" : "handle indicator"}
  />
            </div>
            {children}
          </>}
      </SwitchButton>
      {description && <Description>{description}</Description>}
      <FieldError>{errorMessage}</FieldError>
    </SwitchField>;
}
