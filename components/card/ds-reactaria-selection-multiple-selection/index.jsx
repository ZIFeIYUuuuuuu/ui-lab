import React from "react";
"use client";
import { ListBox, ListBoxItem } from "../../_shared/react-aria-starter/ListBox.jsx";
import { useState } from "react";
function Example() {
  let [selectedKeys, setSelectedKeys] = useState(/* @__PURE__ */ new Set(["cheese"]));
  return <div>
      <ListBox
    aria-label="Sandwich contents"
    selectionMode="multiple"
    selectedKeys={selectedKeys}
    onSelectionChange={setSelectedKeys}
  >
        <ListBoxItem id="lettuce">Lettuce</ListBoxItem>
        <ListBoxItem id="tomato">Tomato</ListBoxItem>
        <ListBoxItem id="cheese">Cheese</ListBoxItem>
        <ListBoxItem id="tuna">Tuna Salad</ListBoxItem>
        <ListBoxItem id="egg">Egg Salad</ListBoxItem>
        <ListBoxItem id="ham">Ham</ListBoxItem>
      </ListBox>
      <p>selectedKeys: {selectedKeys === "all" ? "all" : [...selectedKeys].join(", ")}</p>
    </div>;
}

export default Example;
