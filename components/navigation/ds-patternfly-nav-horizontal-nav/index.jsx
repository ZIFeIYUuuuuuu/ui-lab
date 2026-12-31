import React from "react";
import { useState } from "react";
import { Nav } from "@patternfly/react-core/dist/esm/components/Nav/Nav.js";
import { NavItem } from "@patternfly/react-core/dist/esm/components/Nav/NavItem.js";
import { NavList } from "@patternfly/react-core/dist/esm/components/Nav/NavList.js";
export const NavHorizontalNav = () => {
  const [activeItem, setActiveItem] = useState(0);
  const onSelect = (_event, result) => {
    setActiveItem(result.itemId);
  };
  return <Nav onSelect={onSelect} variant="horizontal" aria-label="Horizontal nav local">
      <NavList>
        {Array.from({ length: 10 }).map((_value, index) => {
    const num = index + 1;
    return <NavItem
      preventDefault
      key={num}
      itemId={num}
      isActive={activeItem === num}
      id={`horizontal-nav-${num}`}
      to={`#horizontal-nav-${num}`}
    >
              Horizontal navigation item {num}
            </NavItem>;
  })}
      </NavList>
    </Nav>;
};

export default NavHorizontalNav;
