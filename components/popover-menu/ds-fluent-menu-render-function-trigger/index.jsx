import * as React from "react";
import { ChevronDownRegular } from "@fluentui/react-icons/svg/chevron-down";
import { Menu, MenuTrigger, MenuList, MenuItem, MenuPopover } from "@fluentui/react-menu";
const buttonStyle = { height: 22, verticalAlign: "middle" };
export const RenderFunctionTrigger = () => {
  const [open, setOpen] = React.useState(false);
  const onOpenChange = (e, data) => {
    setOpen(data.open);
  };
  return <Menu open={open} onOpenChange={onOpenChange}>
      <MenuTrigger disableButtonEnhancement>
        {(props) => <div>
            <button style={buttonStyle}>Custom Trigger</button>
            <button {...props} style={buttonStyle} aria-label="Open menu">
              <ChevronDownRegular fontSize={16} />
            </button>
          </div>}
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

export default RenderFunctionTrigger;
