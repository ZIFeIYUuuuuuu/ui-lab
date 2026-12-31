import React from "react";
"use client";
import { useFocusRing } from "react-aria/useFocusRing";
function Example() {
  let { isFocusVisible, focusProps } = useFocusRing();
  return <button
    {...focusProps}
    style={{
      WebkitAppearance: "none",
      appearance: "none",
      background: "green",
      border: "none",
      color: "white",
      fontSize: 14,
      padding: "8px 12px",
      borderRadius: 8,
      outline: isFocusVisible ? "2px solid dodgerblue" : "none",
      outlineOffset: 2
    }}
  >
      Test
    </button>;
}

export default Example;
