import React from "react";
"use client";
import { MenuTrigger, Menu, MenuItem, SubmenuTrigger, Separator } from "../../_shared/react-aria-starter/Menu.jsx";
import { Button } from "react-aria-components/Button";
export default function Example(){return (<MenuTrigger trigger="contextMenu">
  <Button className="context-menu-trigger">
    Right click here
  </Button>
  <Menu>
    <MenuItem>Open</MenuItem>
    <SubmenuTrigger>
      <MenuItem>Open with</MenuItem>
      <Menu>
        <MenuItem>Preview</MenuItem>
        <MenuItem>Photoshop</MenuItem>
        <MenuItem>Safari</MenuItem>
      </Menu>
    </SubmenuTrigger>
    <Separator />
    <MenuItem>Get Info</MenuItem>
    <MenuItem>Rename</MenuItem>
    <MenuItem>Duplicate</MenuItem>
    <MenuItem>Move to Trash</MenuItem>
  </Menu>
</MenuTrigger>);}
