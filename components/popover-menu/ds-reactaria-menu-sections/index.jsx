import React from "react";
"use client";
import { MenuTrigger, Menu, MenuItem, MenuSection, Header } from "../../_shared/react-aria-starter/Menu.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
export default function Example(){return (<MenuTrigger>
  <Button>Publish</Button>
  <Menu>

    <MenuSection>
      <Header>Export</Header>

      <MenuItem>Image…</MenuItem>
      <MenuItem>Video…</MenuItem>
      <MenuItem>Text…</MenuItem>
    </MenuSection>
    <MenuSection>
      <Header>Share</Header>
      <MenuItem>YouTube…</MenuItem>
      <MenuItem>Instagram…</MenuItem>
      <MenuItem>Email…</MenuItem>
    </MenuSection>
  </Menu>
</MenuTrigger>);}
