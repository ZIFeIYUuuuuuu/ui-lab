import React from "react";
import { Field } from "@fluentui/react-field";
import { Input } from "@fluentui/react-input";
import { InfoLabel } from "@fluentui/react-infolabel";
export const Info = () => <Field
  label={{
    // Setting children to a render function allows you to replace the entire slot.
    // The first param is the component for the slot (Label), which we're ignoring to use InfoLabel instead.
    // The second param are the props for the slot, which need to be passed to the InfoLabel.
    children: (_, slotProps) => <InfoLabel {...slotProps} info="Example info">
          Field with an info button
        </InfoLabel>
  }}
>
    <Input />
  </Field>;

export default Info;
