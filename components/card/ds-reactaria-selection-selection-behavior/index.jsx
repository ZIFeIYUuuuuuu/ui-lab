import React from "react";
"use client";
import { ListBox, ListBoxItem } from "../../_shared/react-aria-starter/ListBox.jsx";
import { useState } from "react";
function Example(props) {
  let [selectedKeys, setSelectedKeys] = useState(/* @__PURE__ */ new Set());
  return <ListBox
    {...props}
    aria-label="ListBox"
    selectionMode="multiple"
    selectedKeys={selectedKeys}
    onSelectionChange={setSelectedKeys}
  >
      <ListBoxItem id="one">One</ListBoxItem>
      <ListBoxItem id="two">Two</ListBoxItem>
      <ListBoxItem id="three">Three</ListBoxItem>
    </ListBox>;
}

export default Example;
