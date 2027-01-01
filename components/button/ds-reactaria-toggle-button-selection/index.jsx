import React from "react";
"use client";
import { useState } from "react";
import { ToggleButton } from "../../_shared/react-aria-starter/ToggleButton.jsx";
import { Star } from "lucide-react";
function Example(props) {
  let [selected, setSelection] = useState(false);
  return <>
      <ToggleButton
    {...props}
    aria-label="Star"
    isSelected={selected}
    onChange={setSelection}
  >

        <Star size={18} />
      </ToggleButton>
      <p>{selected ? "Starred" : "Not starred"}</p>
    </>;
}

export default Example;
