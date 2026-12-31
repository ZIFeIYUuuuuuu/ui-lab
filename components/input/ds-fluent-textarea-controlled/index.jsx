import * as React from "react";
import { Field } from "@fluentui/react-field";
import { Textarea } from "@fluentui/react-textarea";
export const Controlled = () => {
  const [value, setValue] = React.useState("initial value");
  const onChange = (ev, data) => {
    if (data.value.length <= 50) {
      setValue(data.value);
    }
  };
  return <Field label="Controlled Textarea limiting the value to 50 characters">
      <Textarea value={value} onChange={onChange} />
    </Field>;
};

export default Controlled;
