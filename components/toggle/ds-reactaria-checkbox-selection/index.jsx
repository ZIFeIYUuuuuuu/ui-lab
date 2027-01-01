import React from "react";
"use client";
import { Checkbox } from "../../_shared/react-aria-starter/Checkbox.jsx";
import { useState } from "react";
function Example(props) {
  let [selected, setSelection] = useState(false);
  return <>
      <Checkbox
    {...props}
    isSelected={selected}
    onChange={setSelection}
  >
        Subscribe
      </Checkbox>
      <p>{`You are ${props.isIndeterminate ? "partially subscribed" : selected ? "subscribed" : "unsubscribed"}`}</p>
    </>;
}

export default Example;
