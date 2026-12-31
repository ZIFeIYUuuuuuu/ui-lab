import * as React from "react";
import { Button } from "@fluentui/react-button";
import { Menu, MenuTrigger, MenuList, MenuItemCheckbox, MenuPopover } from "@fluentui/react-menu";
import { EditFilled, EditRegular } from "@fluentui/react-icons/svg/edit";
import { bundleIcon } from "@fluentui/react-icons/utils";
const EditIcon = bundleIcon(EditFilled, EditRegular);
const MemoCheckbox = React.memo((props) => {
  return <MenuItemCheckbox icon={<EditIcon />} name={props.name} value={props.value}>
      {props.children}
    </MenuItemCheckbox>;
});
export const MemoizedMenuItems = () => {
  return <Menu>
      <MenuTrigger disableButtonEnhancement>
        <Button>Toggle menu</Button>
      </MenuTrigger>
      <MenuPopover>
        <MenuList>
          <MemoCheckbox name="font" value="segoe">
            Segoe
          </MemoCheckbox>
          <MemoCheckbox name="font" value="calibri">
            Calibri
          </MemoCheckbox>
          <MemoCheckbox name="font" value="arial">
            Arial
          </MemoCheckbox>
        </MenuList>
      </MenuPopover>
    </Menu>;
};

export default MemoizedMenuItems;
