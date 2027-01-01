import React from "react";
"use client";
import { Autocomplete, useFilter } from "react-aria-components/Autocomplete";
import { Select, Label, SelectValue } from "react-aria-components/Select";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
import { SelectListBox, SelectItem } from "../../_shared/react-aria-starter/Select.jsx";
import { Popover } from "../../_shared/react-aria-starter/Popover.jsx";
import { SearchField } from "../../_shared/react-aria-starter/SearchField.jsx";
import { ChevronDown } from "lucide-react";
function Example() {
  let { contains } = useFilter({ sensitivity: "base" });
  return <Select>
      <Label>Category</Label>
      <Button>
        <SelectValue />
        <ChevronDown size={18} />
      </Button>
      <Popover hideArrow className="select-popover" style={{ display: "flex", flexDirection: "column" }}>

        <Autocomplete filter={contains}>
          <SearchField aria-label="Search tags" placeholder="Search tags" autoFocus style={{ margin: 4 }} />
          <SelectListBox>

            <SelectItem>News</SelectItem>
            <SelectItem>Travel</SelectItem>
            <SelectItem>Shopping</SelectItem>
            <SelectItem>Business</SelectItem>
            <SelectItem>Entertainment</SelectItem>
            <SelectItem>Food</SelectItem>
            <SelectItem>Technology</SelectItem>
            <SelectItem>Health</SelectItem>
            <SelectItem>Science</SelectItem>
          </SelectListBox>
        </Autocomplete>
      </Popover>
    </Select>;
}

export default Example;
