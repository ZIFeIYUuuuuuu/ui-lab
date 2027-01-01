import React from "react";
import { useState } from "react";
import { TextInput } from "@patternfly/react-core/dist/esm/components/TextInput/TextInput.js";
import { ValidatedOptions } from "@patternfly/react-core/dist/esm/helpers/constants.js";
export const TextInputInvalid = () => {
  const [value, setValue] = useState("");
  return <TextInput
    value={value}
    onChange={(_event, value2) => setValue(value2)}
    isRequired
    validated={ValidatedOptions.error}
    type="text"
    aria-label="invalid text input example"
  />;
};

export default TextInputInvalid;
