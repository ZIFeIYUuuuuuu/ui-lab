import React from "react";
"use client";
import { RadioGroup, Radio } from "../../_shared/react-aria-starter/RadioGroup.jsx";
import { useState } from "react";
function Example() {
  let [selected, setSelected] = useState(null);
  return <>
      <RadioGroup
    label="Favorite sport"
    value={selected}
    onChange={setSelected}
  >

        <Radio value="soccer">Soccer</Radio>
        <Radio value="baseball">Baseball</Radio>
        <Radio value="basketball">Basketball</Radio>
      </RadioGroup>
      <p>Current selection: {selected || "None"}</p>
    </>;
}

export default Example;
