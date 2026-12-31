import * as React from "react";
import { Button } from "@fluentui/react-button";
import { Menu, MenuTrigger, MenuList, MenuItemRadio, MenuPopover } from "@fluentui/react-menu";
import { bundleIcon } from "@fluentui/react-icons/utils";
import { CutRegular, CutFilled } from "@fluentui/react-icons/svg/cut";
import { ClipboardPasteRegular, ClipboardPasteFilled } from "@fluentui/react-icons/svg/clipboard-paste";
import { EditRegular, EditFilled } from "@fluentui/react-icons/svg/edit";
const CutIcon = bundleIcon(CutFilled, CutRegular);
const PasteIcon = bundleIcon(ClipboardPasteFilled, ClipboardPasteRegular);
const EditIcon = bundleIcon(EditFilled, EditRegular);
export const ControlledRadioItems = () => {
  const [checkedValues, setCheckedValues] = React.useState({ font: ["calibri"] });
  const onChange = (e, { name, checkedItems }) => {
    setCheckedValues((s) => ({ ...s, [name]: checkedItems }));
  };
  return <Menu checkedValues={checkedValues} onCheckedValueChange={onChange}>
      <MenuTrigger disableButtonEnhancement>
        <Button>Toggle menu</Button>
      </MenuTrigger>
      <MenuPopover>
        <MenuList>
          <MenuItemRadio icon={<CutIcon />} name="font" value="segoe">
            Segoe
          </MenuItemRadio>
          <MenuItemRadio icon={<PasteIcon />} name="font" value="calibri">
            Calibri
          </MenuItemRadio>
          <MenuItemRadio icon={<EditIcon />} name="font" value="arial">
            Arial
          </MenuItemRadio>
        </MenuList>
      </MenuPopover>
    </Menu>;
};

export default ControlledRadioItems;
