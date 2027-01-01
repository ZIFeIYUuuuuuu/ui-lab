import React, { useState } from "react";
import { FormControl, TextInput, Stack } from "@primer/react";
import { XCircleFillIcon } from "@primer/octicons-react";

const Example = () => {
  const [value, setValue] = useState("sample text");
  const handleChange = (event) => {
    setValue(event.target.value);
  };
  return <form>
      <FormControl>
        <FormControl.Label>Default label</FormControl.Label>
        <TextInput
    value={value}
    onChange={handleChange}
    trailingAction={<Stack justify="center" style={{ minWidth: "34px" }}>
              {value.length ? <TextInput.Action
      onClick={() => setValue("")}
      icon={XCircleFillIcon}
      aria-label="Clear input"
      tooltipDirection="nw"
    /> : void 0}
            </Stack>}
  />
      </FormControl>
    </form>;
};
export default Example;
