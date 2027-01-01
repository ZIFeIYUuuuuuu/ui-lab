import * as React from "react";
import { Field } from "@fluentui/react-field";
import { SearchBox } from "@fluentui/react-search";
export const Controlled = () => {
  const [value, setValue] = React.useState("initial value");
  const [valid, setValid] = React.useState(true);
  const onChange = (_, data) => {
    if (data.value.length <= 20) {
      setValue(data.value);
      setValid(true);
    } else {
      setValid(false);
    }
  };
  return <Field
    label="Controlled SearchBox limiting the value to 20 characters"
    validationState={valid ? "none" : "warning"}
    validationMessage={valid ? "" : "Input is limited to 20 characters."}
  >
      <SearchBox value={value} onChange={onChange} />
    </Field>;
};

export default Controlled;
