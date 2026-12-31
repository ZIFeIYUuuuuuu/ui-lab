import React from "react";
"use client";
import { MenuTrigger, Menu, MenuItem, MenuSection, Header } from "../../_shared/react-aria-starter/Menu.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
import { useState } from "react";
function Example() {
  let [style, setStyle] = useState(/* @__PURE__ */ new Set(["bold"]));
  let [align, setAlign] = useState(/* @__PURE__ */ new Set(["left"]));
  return <MenuTrigger>
      <Button>Edit</Button>
      <Menu>
        <MenuSection>
          <Header>Clipboard</Header>
          <MenuItem>Cut</MenuItem>
          <MenuItem>Copy</MenuItem>
          <MenuItem>Paste</MenuItem>
        </MenuSection>

        <MenuSection
    selectionMode="multiple"
    selectedKeys={style}
    onSelectionChange={setStyle}
  >

          <Header>Text style</Header>
          <MenuItem id="bold">Bold</MenuItem>
          <MenuItem id="italic">Italic</MenuItem>
          <MenuItem id="underline">Underline</MenuItem>
        </MenuSection>
        <MenuSection selectionMode="single" selectedKeys={align} onSelectionChange={setAlign}>
          <Header>Text alignment</Header>
          <MenuItem id="left">Left</MenuItem>
          <MenuItem id="center">Center</MenuItem>
          <MenuItem id="right">Right</MenuItem>
        </MenuSection>
      </Menu>
    </MenuTrigger>;
}

export default Example;
