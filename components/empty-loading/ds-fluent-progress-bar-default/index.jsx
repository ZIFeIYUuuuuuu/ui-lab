import React from "react";
import { Field } from "@fluentui/react-field";
import { ProgressBar } from "@fluentui/react-progress";
export const Default = (props) => {
  return <Field validationMessage="Default ProgressBar" validationState="none">
      <ProgressBar {...props} value={0.5} />
    </Field>;
};

export default Default;
