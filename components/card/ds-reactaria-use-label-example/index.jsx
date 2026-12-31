import React from "react";
"use client";
import { useLabel } from "react-aria/useLabel";
function ColorField(props) {
  let { labelProps, fieldProps } = useLabel(props);
  return <>
      <label {...labelProps}>{props.label}</label>
      <select {...fieldProps}>
        <option>Indigo</option>
        <option>Maroon</option>
        <option>Chartreuse</option>
      </select>
    </>;
}
export default function Example(){return (<ColorField label="Favorite color" />);}
