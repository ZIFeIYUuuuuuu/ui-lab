import React from "react";
import { useState } from "react";
import { TextInput } from "@patternfly/react-core/dist/esm/components/TextInput/TextInput.js";
export const StartTruncatedTextInput = () => {
  const [value, setValue] = useState(
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat."
  );
  return <TextInput
    isStartTruncated
    value={value}
    type="text"
    onChange={(_event, value2) => setValue(value2)}
    aria-label="start-truncated text input example"
  />;
};

export default StartTruncatedTextInput;
