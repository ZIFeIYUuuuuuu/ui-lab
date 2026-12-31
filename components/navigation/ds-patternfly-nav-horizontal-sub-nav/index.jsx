import React from "react";
import { useState } from "react";
import { Nav } from "@patternfly/react-core/dist/esm/components/Nav/Nav.js";
import { NavItem } from "@patternfly/react-core/dist/esm/components/Nav/NavItem.js";
import { NavList } from "@patternfly/react-core/dist/esm/components/Nav/NavList.js";
export const NavHorizontalSubNav = () => {
  const [activeItem, setActiveItem] = useState(0);
  const onSelect = (_event, result) => {
    setActiveItem(result.itemId);
  };
  return <Nav onSelect={onSelect} variant="horizontal-subnav" aria-label="Horizontal subnav local">
      <NavList>
        {Array.from({ length: 10 }).map((_value, index) => {
    const num = index + 1;
    return <NavItem
      preventDefault
      key={num}
      itemId={num}
      isActive={activeItem === num}
      id={`horizontal-subnav-${num}`}
      to={`#horizontal-subnav-${num}`}
    >
              Horizontal subnav item {num}
            </NavItem>;
  })}
      </NavList>
    </Nav>;
};

export default NavHorizontalSubNav;
