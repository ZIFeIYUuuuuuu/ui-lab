import React from "react";
"use client";
import { Switch } from "../../_shared/react-aria-starter/Switch.jsx";
import { useState } from "react";
function Example(props) {
  let [selected, setSelection] = useState(false);
  return <>
      <Switch
    {...props}
    isSelected={selected}
    onChange={setSelection}
  >
        Low power mode
      </Switch>
      <p>{selected ? "Low" : "High"} power mode active.</p>
    </>;
}

export default Example;
