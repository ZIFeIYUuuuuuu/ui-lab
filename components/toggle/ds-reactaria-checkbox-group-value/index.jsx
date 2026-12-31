import React from "react";
"use client";
import { CheckboxGroup } from "../../_shared/react-aria-starter/CheckboxGroup.jsx";
import { Checkbox } from "../../_shared/react-aria-starter/Checkbox.jsx";
import { useState } from "react";
function Example() {
  let [selected, setSelected] = useState(["soccer", "baseball"]);
  return <>
      <CheckboxGroup
    label="Favorite sports"
    value={selected}
    onChange={setSelected}
  >

        <Checkbox value="soccer">Soccer</Checkbox>
        <Checkbox value="baseball">Baseball</Checkbox>
        <Checkbox value="basketball">Basketball</Checkbox>
      </CheckboxGroup>
      <p>Current selection: {selected.join(", ")}</p>
    </>;
}

export default Example;
