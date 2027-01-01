import React from "react";
"use client";
import { MenuTrigger, Menu, MenuItem, Text, Keyboard } from "../../_shared/react-aria-starter/Menu.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
export default function Example(){return (<MenuTrigger>
  <Button>Permissions</Button>
  <Menu>
    <MenuItem textValue="Copy">

      <Text slot="label">Copy</Text>
      <Text slot="description">Copy the selected text</Text>

      <Keyboard>⌘C</Keyboard>
    </MenuItem>
    <MenuItem textValue="Cut">
      <Text slot="label">Cut</Text>
      <Text slot="description">Cut the selected text</Text>
      <Keyboard>⌘X</Keyboard>
    </MenuItem>
    <MenuItem textValue="Paste">
      <Text slot="label">Paste</Text>
      <Text slot="description">Paste the copied text</Text>
      <Keyboard>⌘V</Keyboard>
    </MenuItem>
  </Menu>
</MenuTrigger>);}
