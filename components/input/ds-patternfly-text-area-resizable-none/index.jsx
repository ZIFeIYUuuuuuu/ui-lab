import React from "react";
import { useState } from "react";
import { TextArea } from "@patternfly/react-core/dist/esm/components/TextArea/TextArea.js";
export const TextAreaResizeNone = () => {
  const [value, setValue] = useState("");
  return <TextArea
    value={value}
    onChange={(_event, value2) => setValue(value2)}
    resizeOrientation="none"
    aria-label="text area resize none example"
  />;
};

export default TextAreaResizeNone;
