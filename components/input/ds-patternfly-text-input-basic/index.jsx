import React from "react";
import { useState } from "react";
import { TextInput } from "@patternfly/react-core/dist/esm/components/TextInput/TextInput.js";
export const TextInputBasic = () => {
  const [value, setValue] = useState("");
  return <TextInput
    value={value}
    type="text"
    onChange={(_event, value2) => setValue(value2)}
    aria-label="text input example"
  />;
};

export default TextInputBasic;
