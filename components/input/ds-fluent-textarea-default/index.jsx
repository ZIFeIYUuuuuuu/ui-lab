import React from "react";
import { Field } from "@fluentui/react-field";
import { Textarea } from "@fluentui/react-textarea";
export const Default = (props) => <Field label="Default Textarea">
    <Textarea {...props} />
  </Field>;

export default Default;
