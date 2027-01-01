import React from "react";
import { Field } from "@fluentui/react-field";
import { ProgressBar } from "@fluentui/react-progress";
export const Indeterminate = () => {
  return <Field validationMessage="Indeterminate ProgressBar" validationState="none">
      <ProgressBar />
    </Field>;
};

export default Indeterminate;
