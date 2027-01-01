import React from "react";
import { MenuList, MenuItem, MenuPopover, MenuTrigger, Menu } from "@fluentui/react-menu";
import { Button } from "@fluentui/react-button";
import { EditRegular, EditFilled } from "@fluentui/react-icons/svg/edit";
import { bundleIcon } from "@fluentui/react-icons/utils";
import { CutRegular, CutFilled } from "@fluentui/react-icons/svg/cut";
import { ClipboardPasteRegular, ClipboardPasteFilled } from "@fluentui/react-icons/svg/clipboard-paste";
import { DeleteFilled, DeleteRegular } from "@fluentui/react-icons/svg/delete";
const EditIcon = bundleIcon(EditFilled, EditRegular);
const CutIcon = bundleIcon(CutFilled, CutRegular);
const PasteIcon = bundleIcon(ClipboardPasteFilled, ClipboardPasteRegular);
const DeleteIcon = bundleIcon(DeleteFilled, DeleteRegular);
export const MultilineItems = () => {
  return <Menu>
      <MenuTrigger>
        <Button>Multiline items</Button>
      </MenuTrigger>
      <MenuPopover>
        <MenuList>
          <MenuItem subText="Cut to clipboard" icon={<CutIcon />}>
            Cut
          </MenuItem>
          <MenuItem subText="Paste from clipboard" icon={<PasteIcon />}>
            Paste
          </MenuItem>
          <MenuItem subText="Edit file" icon={<EditIcon />} disabled>
            Edit
          </MenuItem>
          <MenuItem subText="Delete file" icon={<DeleteIcon />}>
            Delete
          </MenuItem>
        </MenuList>
      </MenuPopover>
    </Menu>;
};

export default MultilineItems;
