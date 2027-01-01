import React from "react";
import { Field } from "@fluentui/react-field";
import { Input } from "@fluentui/react-input";
export const Default = (props) => <Field label="Example field" validationState="success" validationMessage="This is a success message." {...props}>
    <Input />
  </Field>;

export default Default;
