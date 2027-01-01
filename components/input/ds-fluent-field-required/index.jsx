import React from "react";
import { Field } from "@fluentui/react-field";
import { Input } from "@fluentui/react-input";
export const Required = () => <Field label="Required field" required>
    <Input />
  </Field>;

export default Required;
