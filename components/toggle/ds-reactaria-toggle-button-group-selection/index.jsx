import React from "react";
"use client";
import { useState } from "react";
import { ToggleButtonGroup } from "../../_shared/react-aria-starter/ToggleButtonGroup.jsx";
import { ToggleButton } from "../../_shared/react-aria-starter/ToggleButton.jsx";
import { Bold, Italic, Underline, Strikethrough } from "lucide-react";
function Example(props) {
  let [selected, setSelected] = useState(/* @__PURE__ */ new Set(["bold"]));
  return <>
      <ToggleButtonGroup
    {...props}
    aria-label="Text style"
    {...{ selectionMode: "multiple" }}
    selectedKeys={selected}
    onSelectionChange={setSelected}
  >

        <ToggleButton id="bold" aria-label="Bold">
          <Bold size={18} />
        </ToggleButton>
        <ToggleButton id="italic" aria-label="Italic" isDisabled>
          <Italic size={18} />
        </ToggleButton>
        <ToggleButton id="underline" aria-label="Underline">
          <Underline size={18} />
        </ToggleButton>
        <ToggleButton id="strike" aria-label="Strikethrough">
          <Strikethrough size={18} />
        </ToggleButton>
      </ToggleButtonGroup>
      <p>Current selection: {[...selected].join(", ")}</p>
    </>;
}

export default Example;
