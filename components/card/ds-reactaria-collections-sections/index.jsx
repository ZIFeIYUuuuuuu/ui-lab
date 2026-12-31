import React from "react";
"use client";
import { MenuTrigger, Menu, MenuItem, MenuSection, Header } from "../../_shared/react-aria-starter/Menu.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
export default function Example(){return (<MenuTrigger>
  <Button>Menu</Button>
  <Menu>

    <MenuSection>
      <Header>Styles</Header>

      <MenuItem>Bold</MenuItem>
      <MenuItem>Underline</MenuItem>
    </MenuSection>
    <MenuSection>
      <Header>Align</Header>
      <MenuItem>Left</MenuItem>
      <MenuItem>Middle</MenuItem>
      <MenuItem>Right</MenuItem>
    </MenuSection>
  </Menu>
</MenuTrigger>);}
