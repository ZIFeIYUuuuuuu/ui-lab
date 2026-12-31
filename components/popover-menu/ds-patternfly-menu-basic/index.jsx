import React from "react";
import { Fragment, useState } from "react";
import { Menu } from "@patternfly/react-core/dist/esm/components/Menu/Menu.js";
import { MenuContent } from "@patternfly/react-core/dist/esm/components/Menu/MenuContent.js";
import { MenuList } from "@patternfly/react-core/dist/esm/components/Menu/MenuList.js";
import { MenuItem } from "@patternfly/react-core/dist/esm/components/Menu/MenuItem.js";
import { Checkbox } from "@patternfly/react-core/dist/esm/components/Checkbox/Checkbox.js";
export const MenuBasic = () => {
  const [activeItem, setActiveItem] = useState(0);
  const [isPlain, setIsPlain] = useState(false);
  const onSelect = (_event, itemId) => {
    const item = itemId;
    console.log(`clicked ${itemId}`);
    setActiveItem(item);
  };
  const togglePlain = (checked) => {
    setIsPlain(checked);
  };
  return <Fragment>
      <Menu activeItemId={activeItem} onSelect={onSelect} isPlain={isPlain}>
        <MenuContent>
          <MenuList>
            <MenuItem itemId={0}>Action</MenuItem>
            <MenuItem
    itemId={1}
    to="#default-link2"
    onClick={(event) => event.preventDefault()}
  >
              Link
            </MenuItem>
            <MenuItem isDisabled>Disabled action</MenuItem>
            <MenuItem isDisabled to="#default-link4">
              Disabled link
            </MenuItem>
            <MenuItem isAriaDisabled tooltipProps={{ content: "aria-disabled action", position: "top" }}>
              Aria-disabled action
            </MenuItem>
            <MenuItem
    isAriaDisabled
    to="#default-link5"
    tooltipProps={{ content: "aria-disabled link", position: "top" }}
  >
              Aria-disabled link
            </MenuItem>
          </MenuList>
        </MenuContent>
      </Menu>
      <div style={{ marginTop: 20 }}>
        <Checkbox
    label="Plain menu"
    isChecked={isPlain}
    onChange={(_event, checked) => togglePlain(checked)}
    aria-label="plain menu checkbox"
    id="toggle-plain"
    name="toggle-plain"
  />
      </div>
    </Fragment>;
};

export default MenuBasic;
