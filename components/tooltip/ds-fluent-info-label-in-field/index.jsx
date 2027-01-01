import React from "react";
import { Field } from "@fluentui/react-field";
import { InfoLabel } from "@fluentui/react-infolabel";
import { Input } from "@fluentui/react-input";
export const InField = () => <Field
  label={{
    children: (_, props) => <InfoLabel {...props} info="Example info">
          Field with info label
        </InfoLabel>
  }}
>
    <Input />
  </Field>;

export default InField;
