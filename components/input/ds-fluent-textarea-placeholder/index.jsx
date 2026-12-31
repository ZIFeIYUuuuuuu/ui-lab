import React from "react";
import { Field } from "@fluentui/react-field";
import { Textarea } from "@fluentui/react-textarea";
export const Placeholder = () => <Field label="Textarea with placeholder">
    <Textarea placeholder="type here..." />
  </Field>;

export default Placeholder;
