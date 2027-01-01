import React from "react";
import { useState } from "react";
import { Nav } from "@patternfly/react-core/dist/esm/components/Nav/Nav.js";
import { NavItem } from "@patternfly/react-core/dist/esm/components/Nav/NavItem.js";
import { NavList } from "@patternfly/react-core/dist/esm/components/Nav/NavList.js";
export const NavDefault = () => {
  const [activeItem, setActiveItem] = useState(0);
  const onSelect = (_event, result) => {
    setActiveItem(result.itemId);
  };
  return <Nav onSelect={onSelect} aria-label="Default global" ouiaId="DefaultNav">
      <NavList>
        <NavItem preventDefault id="nav-default-link1" to="#nav-default-link1" itemId={0} isActive={activeItem === 0}>
          Default Link 1
        </NavItem>
        <NavItem preventDefault id="nav-default-link2" to="#nav-default-link2" itemId={1} isActive={activeItem === 1}>
          Default Link 2
        </NavItem>
        <NavItem preventDefault id="nav-default-link3" to="#nav-default-link3" itemId={2} isActive={activeItem === 2}>
          Default Link 3
        </NavItem>
        <NavItem preventDefault id="nav-default-link4" to="#nav-default-link4" itemId={3} isActive={activeItem === 3}>
          Default Link 4
        </NavItem>
      </NavList>
    </Nav>;
};

export default NavDefault;
