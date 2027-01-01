import React from "react";
"use client";
import { useField } from "react-aria/useField";
function ContactPicker(props) {
  let { labelProps, fieldProps, descriptionProps, errorMessageProps } = useField(props);
  return <div style={{ display: "flex", flexDirection: "column", width: 200, marginBottom: 20 }}>
      <label {...labelProps}>{props.label}</label>
      <select {...fieldProps}>
        <option>Email</option>
        <option>Phone</option>
        <option>Fax</option>
        <option>Carrier pigeon</option>
      </select>
      {props.description && <div {...descriptionProps} style={{ fontSize: 12 }}>{props.description}</div>}
      {props.errorMessage && <div {...errorMessageProps} style={{ color: "#b00020", fontSize: 12 }}>{props.errorMessage}</div>}
    </div>;
}
export default function Example(){return (<>
  <ContactPicker
  label="Preferred contact method"
  description="Select the best way to contact you about issues with your account."
/>
  <ContactPicker
  label="Preferred contact method"
  errorMessage="Select a contact method."
/>
</>);}
