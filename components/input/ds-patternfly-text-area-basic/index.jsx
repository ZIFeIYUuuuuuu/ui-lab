import React from "react";
import { useState } from "react";
import { TextArea } from "@patternfly/react-core/dist/esm/components/TextArea/TextArea.js";
export const TextAreaBasic = () => {
  const [value, setValue] = useState("");
  return <TextArea value={value} onChange={(_event, value2) => setValue(value2)} aria-label="text area example" />;
};

export default TextAreaBasic;
