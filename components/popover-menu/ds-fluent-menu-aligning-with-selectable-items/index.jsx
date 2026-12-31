import React from "react";
import { Button } from "@fluentui/react-button";
import { Menu, MenuTrigger, MenuList, MenuItem, MenuItemCheckbox, MenuPopover } from "@fluentui/react-menu";
import { CutRegular, CutFilled } from "@fluentui/react-icons/svg/cut";
import { bundleIcon } from "@fluentui/react-icons/utils";
const CutIcon = bundleIcon(CutFilled, CutRegular);
export const AligningWithSelectableItems = () => <Menu hasIcons hasCheckmarks>
    <MenuTrigger disableButtonEnhancement>
      <Button>Toggle menu</Button>
    </MenuTrigger>
    <MenuPopover>
      <MenuList>
        <MenuItemCheckbox icon={<CutIcon />} name="edit" value="cut">
          Checkbox item
        </MenuItemCheckbox>
        <MenuItem>Menu item</MenuItem>
        <MenuItem>Menu item</MenuItem>
      </MenuList>
    </MenuPopover>
  </Menu>;

export default AligningWithSelectableItems;
