import React from "react";
import { createRef, useState } from "react";
import { Menu } from "@patternfly/react-core/dist/esm/components/Menu/Menu.js";
import { MenuContent } from "@patternfly/react-core/dist/esm/components/Menu/MenuContent.js";
import { MenuList } from "@patternfly/react-core/dist/esm/components/Menu/MenuList.js";
import { MenuItem } from "@patternfly/react-core/dist/esm/components/Menu/MenuItem.js";
import { Divider } from "@patternfly/react-core/dist/esm/components/Divider/Divider.js";
import { DrilldownMenu } from "@patternfly/react-core/dist/esm/components/Menu/DrilldownMenu.js";
import { MenuSearch } from "@patternfly/react-core/dist/esm/components/Menu/MenuSearch.js";
import { MenuSearchInput } from "@patternfly/react-core/dist/esm/components/Menu/MenuSearchInput.js";
import { SearchInput } from "@patternfly/react-core/dist/esm/components/SearchInput/SearchInput.js";
export const MenuWithDrilldown = () => {
  const [menuDrilledIn, setMenuDrilledIn] = useState([]);
  const [drilldownPath, setDrilldownPath] = useState([]);
  const [menuHeights, setMenuHeights] = useState({});
  const [activeMenu, setActiveMenu] = useState("filter_drilldown-rootMenu");
  const drillIn = (_event, fromMenuId, toMenuId, pathId) => {
    setMenuDrilledIn([...menuDrilledIn, fromMenuId]);
    setDrilldownPath([...drilldownPath, pathId]);
    setActiveMenu(toMenuId);
  };
  const drillOut = (_event, toMenuId) => {
    const menuDrilledInSansLast = menuDrilledIn.slice(0, menuDrilledIn.length - 1);
    const pathSansLast = drilldownPath.slice(0, drilldownPath.length - 1);
    setMenuDrilledIn(menuDrilledInSansLast);
    setDrilldownPath(pathSansLast);
    setActiveMenu(toMenuId);
  };
  const setHeight = (menuId, height) => {
    if (menuHeights[menuId] === void 0 || menuId !== "filter_drilldown-rootMenu" && menuHeights[menuId] !== height) {
      setMenuHeights({ ...menuHeights, [menuId]: height });
    }
  };
  const searchRef = createRef();
  const [startInput, setStartInput] = useState("");
  const handleStartTextInputChange = (value) => {
    setStartInput(value);
    searchRef?.current?.focus();
  };
  const startDrillItems = [
    {
      item: "Application grouping",
      rest: { description: "Description text" }
    },
    { item: "Labels" },
    { item: "Annotations" },
    { item: "Count" },
    { item: "Count 2" },
    { item: "Count 3" },
    { item: "Other" }
  ];
  const mapped = startDrillItems.filter((opt) => !startInput || opt.item.toLowerCase().includes(startInput.toString().toLowerCase())).map((opt, index) => <MenuItem key={opt.item} itemId={index} {...opt.rest}>
        {opt.item}
      </MenuItem>);
  if (startInput && mapped.length === 0) {
    mapped.push(
      <MenuItem isDisabled key="no result">
        No results found
      </MenuItem>
    );
  }
  return <Menu
    id="filter_drilldown-rootMenu"
    containsDrilldown
    drilldownItemPath={drilldownPath}
    drilledInMenus={menuDrilledIn}
    activeMenu={activeMenu}
    onDrillIn={drillIn}
    onDrillOut={drillOut}
    onGetMenuHeight={setHeight}
  >
      <MenuContent menuHeight={`${menuHeights[activeMenu]}px`}>
        <MenuList>
          <MenuItem
    itemId="filter_group:start_rollout"
    direction="down"
    drilldownMenu={<DrilldownMenu id="filter_drilldown-drilldownMenuStart">
                <MenuItem itemId="filter_group:start_rollout_breadcrumb" direction="up">
                  Start rollout
                </MenuItem>
                <Divider component="li" />
                <MenuSearch>
                  <MenuSearchInput>
                    <SearchInput
      ref={searchRef}
      value={startInput}
      aria-label="Filter menu items"
      onChange={(_event, value) => handleStartTextInputChange(value)}
      onClear={() => handleStartTextInputChange("")}
    />
                  </MenuSearchInput>
                </MenuSearch>
                <Divider component="li" />
                {mapped}
              </DrilldownMenu>}
  >
            Start rollout
          </MenuItem>
          <MenuItem itemId="item-a">Item B</MenuItem>
          <MenuItem itemId="item-b">Item C</MenuItem>
          <MenuItem itemId="item-c">Item D</MenuItem>
        </MenuList>
      </MenuContent>
    </Menu>;
};

export default MenuWithDrilldown;
