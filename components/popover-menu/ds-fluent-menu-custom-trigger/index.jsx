import * as React from "react";
import { Button } from "@fluentui/react-button";
import { Menu, MenuTrigger, MenuList, MenuItem, MenuPopover } from "@fluentui/react-menu";
const CustomMenuTrigger = React.forwardRef((props, ref) => {
  return <Button {...props} ref={ref}>
      Custom Trigger
    </Button>;
});
export const CustomTrigger = () => {
  const [open, setOpen] = React.useState(false);
  const onOpenChange = (e, data) => {
    setOpen(data.open);
  };
  return <Menu open={open} onOpenChange={onOpenChange}>
      <MenuTrigger disableButtonEnhancement>
        <CustomMenuTrigger />
      </MenuTrigger>

      <MenuPopover>
        <MenuList>
          <MenuItem>New </MenuItem>
          <MenuItem>New Window</MenuItem>
          <MenuItem disabled>Open File</MenuItem>
          <MenuItem>Open Folder</MenuItem>
        </MenuList>
      </MenuPopover>
    </Menu>;
};

export default CustomTrigger;
