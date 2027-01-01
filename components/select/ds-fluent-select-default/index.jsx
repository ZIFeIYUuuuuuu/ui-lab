import React from "react";
import { Select } from "@fluentui/react-select";
import { useId } from "@fluentui/react-utilities";
export const Default = (props) => {
  const selectId = useId();
  return <>
      <label htmlFor={selectId}>Color</label>
      <Select id={selectId} {...props}>
        <option>Red</option>
        <option>Green</option>
        <option>Blue</option>
      </Select>
    </>;
};

export default Default;
