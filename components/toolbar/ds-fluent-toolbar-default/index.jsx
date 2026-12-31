import React from "react";
import { FontIncrease24Regular } from "@fluentui/react-icons/svg/font-increase";
import { FontDecrease24Regular } from "@fluentui/react-icons/svg/font-decrease";
import { TextFont24Regular } from "@fluentui/react-icons/svg/text-font";
import { MoreHorizontal24Filled } from "@fluentui/react-icons/svg/more-horizontal";
import { Toolbar, ToolbarButton, ToolbarDivider } from "@fluentui/react-toolbar";
import { Menu, MenuTrigger, MenuPopover, MenuList, MenuItem } from "@fluentui/react-menu";
export const Default = (props) => <Toolbar aria-label="Default" {...props}>
    <ToolbarButton aria-label="Increase Font Size" appearance="primary" icon={<FontIncrease24Regular />} />
    <ToolbarButton aria-label="Decrease Font Size" icon={<FontDecrease24Regular />} />
    <ToolbarButton aria-label="Reset Font Size" icon={<TextFont24Regular />} />
    <ToolbarDivider />
    <Menu>
      <MenuTrigger>
        <ToolbarButton aria-label="More" icon={<MoreHorizontal24Filled />} />
      </MenuTrigger>

      <MenuPopover>
        <MenuList>
          <MenuItem>New </MenuItem>
          <MenuItem>New Window</MenuItem>
          <MenuItem disabled>Open File</MenuItem>
          <MenuItem>Open Folder</MenuItem>
        </MenuList>
      </MenuPopover>
    </Menu>
  </Toolbar>;

export default Default;
