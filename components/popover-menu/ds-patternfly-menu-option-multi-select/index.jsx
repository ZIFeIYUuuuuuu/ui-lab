import React from "react";
import { useState } from "react";
import { Menu } from "@patternfly/react-core/dist/esm/components/Menu/Menu.js";
import { MenuContent } from "@patternfly/react-core/dist/esm/components/Menu/MenuContent.js";
import { MenuList } from "@patternfly/react-core/dist/esm/components/Menu/MenuList.js";
import { MenuItem } from "@patternfly/react-core/dist/esm/components/Menu/MenuItem.js";
import RhUiTableIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-table-icon";
export const MenuOptionMultiSelect = () => {
  const [selectedItems, setSelectedItems] = useState([]);
  const onSelect = (_event, itemId) => {
    const item = itemId;
    if (selectedItems.indexOf(item) !== -1) {
      setSelectedItems(selectedItems.filter((id) => id !== item));
    } else {
      setSelectedItems([...selectedItems, item]);
    }
  };
  return <Menu role="listbox" onSelect={onSelect} activeItemId={0} selected={selectedItems}>
      <MenuContent>
        <MenuList isAriaMultiselectable aria-label="Menu multi select example">
          <MenuItem itemId={0}>Option 1</MenuItem>
          <MenuItem itemId={1}>Option 2</MenuItem>
          <MenuItem icon={<RhUiTableIcon />} itemId={2}>
            Option 3
          </MenuItem>
        </MenuList>
      </MenuContent>
    </Menu>;
};

export default MenuOptionMultiSelect;
