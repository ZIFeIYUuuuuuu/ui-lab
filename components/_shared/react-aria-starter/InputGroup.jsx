import React from "react";
"use client";
import { composeRenderProps } from "react-aria-components/composeRenderProps";
import { Group } from "react-aria-components/Group";
import { InputContext } from "react-aria-components/Input";
import { Label } from "./Form";
import { useId } from "react";
import "./InputGroup.css";
export function InputGroup(props) {
  let id = useId();
  return <div className="input-group">
      {props.label && <Label elementType="span" id={id}>
          {props.label}
        </Label>}
      <Group {...props} aria-labelledby={id} className="react-aria-Group inset">
        {composeRenderProps(props.children, (children, renderProps) => <InputContext.Provider value={{ disabled: renderProps.isDisabled }}>
            {children}
          </InputContext.Provider>)}
      </Group>
    </div>;
}
