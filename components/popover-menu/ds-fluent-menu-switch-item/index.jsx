import React from "react";
import { Button } from "@fluentui/react-button";
import { Menu, MenuTrigger, MenuList, MenuItem, MenuPopover, MenuItemSwitch } from "@fluentui/react-menu";
export const SwitchItem = () => <Menu>
    <MenuTrigger disableButtonEnhancement>
      <Button>Toggle menu</Button>
    </MenuTrigger>

    <MenuPopover>
      <MenuList>
        <MenuItem>New</MenuItem>
        <MenuItem>New Window</MenuItem>
        <MenuItem disabled>Open File</MenuItem>
        <MenuItem>Open Folder</MenuItem>
        <MenuItemSwitch name="new-explorer" value="new-explorer">
          Try V2
        </MenuItemSwitch>
      </MenuList>
    </MenuPopover>
  </Menu>;

export default SwitchItem;
