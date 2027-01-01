import React from "react";
"use client";
import { MenuTrigger, Menu } from "../../_shared/react-aria-starter/Menu.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
export default function Example(){return (<MenuTrigger>
  <Button>Actions</Button>
  <Menu
  aria-label="Actions"
  renderEmptyState={() => "No actions available."}
>
    {[]}
  </Menu>
</MenuTrigger>);}
