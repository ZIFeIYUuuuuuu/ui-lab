import React from "react";
"use client";
import { Autocomplete, useFilter } from "react-aria-components/Autocomplete";
import { MenuTrigger, Menu, MenuItem } from "../../_shared/react-aria-starter/Menu.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
import { SearchField } from "../../_shared/react-aria-starter/SearchField.jsx";
function Example() {
  let { contains } = useFilter({ sensitivity: "base" });
  return <MenuTrigger>
      <Button>Add tag...</Button>
      <div style={{ display: "flex", flexDirection: "column", maxHeight: "inherit" }}>

        <Autocomplete filter={contains}>
          <SearchField aria-label="Search tags" placeholder="Search tags" autoFocus style={{ margin: 4 }} />
          <Menu style={{ flex: 1 }}>

            <MenuItem>News</MenuItem>
            <MenuItem>Travel</MenuItem>
            <MenuItem>Shopping</MenuItem>
            <MenuItem>Business</MenuItem>
            <MenuItem>Entertainment</MenuItem>
            <MenuItem>Food</MenuItem>
            <MenuItem>Technology</MenuItem>
            <MenuItem>Health</MenuItem>
            <MenuItem>Science</MenuItem>
          </Menu>
        </Autocomplete>
      </div>
    </MenuTrigger>;
}

export default Example;
