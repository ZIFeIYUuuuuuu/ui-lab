import React from "react";
import { useRef, useState } from "react";
import { TextInput } from "@patternfly/react-core/dist/esm/components/TextInput/TextInput.js";
export const TextInputSelectUsingRef = () => {
  const [value, setValue] = useState("select all on click");
  const ref = useRef(null);
  return <TextInput
    ref={ref}
    value={value}
    onFocus={() => ref?.current?.select()}
    onChange={(_event, value2) => setValue(value2)}
    aria-label="select-all"
  />;
};

export default TextInputSelectUsingRef;
