import React from "react";
"use client";
import { useFocusVisible } from "react-aria/useFocusVisible";
function Example() {
  let { isFocusVisible } = useFocusVisible({ isTextInput: true });
  return <>
      <div>Focus visible: {String(isFocusVisible)}</div>
      <label style={{ display: "block" }}>
        First Name: <input />
      </label>
      <label style={{ display: "block" }}>
        Last Name: <input />
      </label>
    </>;
}

export default Example;
