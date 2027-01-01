import React from "react";
import { useState } from "react";
import { TextArea } from "@patternfly/react-core/dist/esm/components/TextArea/TextArea.js";
export const TextAreaInvalid = () => {
  const [value, setValue] = useState("");
  return <TextArea
    value={value}
    onChange={(_event, value2) => setValue(value2)}
    isRequired
    validated={"error"}
    aria-label="invalid text area example"
  />;
};

export default TextAreaInvalid;
