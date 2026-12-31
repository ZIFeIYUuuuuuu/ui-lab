import React from "react";
"use client";
import { MenuTrigger, Menu, MenuItem } from "../../_shared/react-aria-starter/Menu.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
import { useState } from "react";
function Example(props) {
  let [selected, setSelected] = useState(/* @__PURE__ */ new Set(["rulers"]));
  return <>
      <MenuTrigger>
        <Button>View</Button>
        <Menu
    {...props}
    {...{ selectionMode: "multiple" }}
    selectedKeys={selected}
    onSelectionChange={setSelected}
  >

          <MenuItem id="grid">Pixel grid</MenuItem>
          <MenuItem id="rulers">Rulers</MenuItem>
          <MenuItem id="comments" isDisabled>Comments</MenuItem>
          <MenuItem id="layout">Layout guides</MenuItem>
          <MenuItem id="toolbar">Toolbar</MenuItem>
        </Menu>
      </MenuTrigger>
      <p>Current selection: {selected === "all" ? "all" : [...selected].join(", ")}</p>
    </>;
}

export default Example;
