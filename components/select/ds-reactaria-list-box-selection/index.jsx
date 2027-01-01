import React from "react";
"use client";
import { ListBox, ListBoxItem } from "../../_shared/react-aria-starter/ListBox.jsx";
import { useState } from "react";
function Example(props) {
  let [selected, setSelected] = useState(/* @__PURE__ */ new Set(["cheese"]));
  return <div>
      <ListBox
    {...props}
    aria-label="Sandwich contents"
    {...{ selectionMode: "multiple" }}
    selectedKeys={selected}
    onSelectionChange={setSelected}
  >
        <ListBoxItem id="lettuce">Lettuce</ListBoxItem>
        <ListBoxItem id="tomato">Tomato</ListBoxItem>
        <ListBoxItem id="cheese">Cheese</ListBoxItem>
        <ListBoxItem id="tuna" isDisabled>Tuna Salad</ListBoxItem>
        <ListBoxItem id="egg">Egg Salad</ListBoxItem>
        <ListBoxItem id="ham">Ham</ListBoxItem>
      </ListBox>
      <p>Current selection: {selected === "all" ? "all" : [...selected].join(", ")}</p>
    </div>;
}

export default Example;
