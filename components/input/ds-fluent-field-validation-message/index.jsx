import React from "react";
import { Field } from "@fluentui/react-field";
import { Input } from "@fluentui/react-input";
import { makeResetStyles } from "@griffel/react";
import { tokens } from "@fluentui/react-theme";
import { SparkleFilled } from "@fluentui/react-icons/svg/sparkle";
const useStackClassName = makeResetStyles({
  display: "flex",
  flexDirection: "column",
  rowGap: tokens.spacingVerticalL
});
export const ValidationMessage = () => <div className={useStackClassName()}>
    <Field label="Error state" validationMessage="This is an error message.">
      <Input />
    </Field>
    <Field label="Warning state" validationState="warning" validationMessage="This is a warning message.">
      <Input />
    </Field>
    <Field label="Success state" validationState="success" validationMessage="This is a success message.">
      <Input />
    </Field>
    <Field
  label="Custom state"
  validationState="none"
  validationMessageIcon={<SparkleFilled />}
  validationMessage="This is a custom message."
>
      <Input />
    </Field>
  </div>;

export default ValidationMessage;
