import React from "react";
"use client";
import { MenuTrigger, Menu, MenuItem } from "../../_shared/react-aria-starter/Menu.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
function Example() {
  let items = [
    { id: 1, name: "New file\u2026" },
    { id: 2, name: "New window" },
    { id: 3, name: "Open\u2026" },
    { id: 4, name: "Save" },
    { id: 5, name: "Save as\u2026" },
    { id: 6, name: "Revert file" },
    { id: 7, name: "Print\u2026" },
    { id: 8, name: "Close window" },
    { id: 9, name: "Quit" }
  ];
  return <MenuTrigger>
      <Button>File</Button>

      <Menu items={items}>
        {(item) => <MenuItem>{item.name}</MenuItem>}
      </Menu>

    </MenuTrigger>;
}

export default Example;
