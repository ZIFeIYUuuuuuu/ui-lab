import React from "react";
"use client";
import { MenuTrigger, Menu, MenuItem } from "../../_shared/react-aria-starter/Menu.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
export default function Example(){return (<MenuTrigger>
  <Button>Menu</Button>
  <Menu>
    <MenuItem>Open</MenuItem>
    <MenuItem>Edit</MenuItem>
    <MenuItem>Delete</MenuItem>
  </Menu>
</MenuTrigger>);}
