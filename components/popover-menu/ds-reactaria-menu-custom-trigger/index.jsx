import React from "react";
"use client";
import { Pressable } from "react-aria-components/Menu";
import { MenuTrigger, Menu, MenuItem } from "../../_shared/react-aria-starter/Menu.jsx";
export default function Example(){return (<MenuTrigger>

  <Pressable>
    <span role="button">Custom trigger</span>
  </Pressable>

  <Menu>
    <MenuItem>Open</MenuItem>
    <MenuItem>Rename…</MenuItem>
    <MenuItem>Duplicate</MenuItem>
    <MenuItem>Delete…</MenuItem>
  </Menu>
</MenuTrigger>);}
