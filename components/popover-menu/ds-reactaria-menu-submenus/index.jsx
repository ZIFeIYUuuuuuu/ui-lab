import React from "react";
"use client";
import { MenuTrigger, SubmenuTrigger, Menu, MenuItem } from "../../_shared/react-aria-starter/Menu.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
export default function Example(){return (<MenuTrigger>
  <Button>Actions</Button>
  <Menu>
    <MenuItem>Cut</MenuItem>
    <MenuItem>Copy</MenuItem>
    <MenuItem>Delete</MenuItem>

    <SubmenuTrigger>
      <MenuItem>Share</MenuItem>

      <Menu>
        <MenuItem>SMS</MenuItem>
        <MenuItem>Instagram</MenuItem>
        <SubmenuTrigger>
          <MenuItem>Email</MenuItem>
          <Menu>
            <MenuItem>Work</MenuItem>
            <MenuItem>Personal</MenuItem>
          </Menu>
        </SubmenuTrigger>
      </Menu>
    </SubmenuTrigger>
  </Menu>
</MenuTrigger>);}
