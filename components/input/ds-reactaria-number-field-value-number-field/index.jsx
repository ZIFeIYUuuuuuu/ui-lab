import React from "react";
"use client";
import { NumberField } from "../../_shared/react-aria-starter/NumberField.jsx";
import { useState } from "react";
function Example() {
  let [value, setValue] = useState(25);
  return <div>
      <NumberField
    label="Cookies to buy"
    value={value}
    onChange={setValue}
  />
      <p>Current value: {value}</p>
    </div>;
}

export default Example;
