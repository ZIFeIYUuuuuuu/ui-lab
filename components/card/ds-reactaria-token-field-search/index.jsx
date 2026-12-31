import React from "react";
"use client";
import { Autocomplete } from "react-aria-components/Autocomplete";
import { Collection } from "react-aria-components/Collection";
import { Token, TokenField } from "../../_shared/react-aria-starter/TokenField.jsx";
import { Header, Menu, MenuItem, MenuSection } from "../../_shared/react-aria-starter/Menu.jsx";
import { Popover } from "../../_shared/react-aria-starter/Popover.jsx";
import { useRef, useState } from "react";
import { TokenFieldValue } from "react-stately/useTokenFieldState";
const usernames = [
  { username: "alexmiller" },
  { username: "sarahjones" },
  { username: "davidkim" },
  { username: "emmawatson" },
  { username: "oliverliu" },
  { username: "ellagreen" },
  { username: "lucasbrown" },
  { username: "amandarivera" },
  { username: "masonlee" },
  { username: "nataliasmith" },
  { username: "benjamintaylor" },
  { username: "zoewilson" },
  { username: "henrywalker" },
  { username: "madelineyoung" },
  { username: "noahscott" },
  { username: "lucygonzalez" },
  { username: "jacobmartin" },
  { username: "averymoore" },
  { username: "loganmurphy" },
  { username: "miahernandez" },
  { username: "danieladair" },
  { username: "sofiacox" },
  { username: "jackharris" },
  { username: "chloebaker" },
  { username: "liamrodriguez" }
];
function Example() {
  let inputRef = useRef(null);
  let [value, setValue] = useState(
    new TokenFieldValue([{ type: "token", text: "From: Alice Smith" }])
  );
  let last = value.segments[value.caretPosition.index];
  let filterText = last?.type === "text" ? last.text : null;
  let suggestions = [];
  if (filterText != null) {
    let users = usernames.filter((item) => item.username.includes(filterText)).map((u) => u.username).slice(0, 5);
    if (users.length > 0) {
      if (!value.segments.some(
        (segment) => segment.type === "token" && segment.text.startsWith("From: ")
      )) {
        suggestions.push({
          name: "From",
          items: users
        });
      }
      suggestions.push({
        name: "To",
        items: users
      });
    }
    suggestions.push({
      name: "Subject",
      items: [filterText]
    });
  }
  return <Autocomplete>
      <TokenField role="searchbox" value={value} onChange={setValue} label="Search" inputRef={inputRef}>
        {(segment) => <Token>{segment.text}</Token>}
      </TokenField>
      <Popover
    triggerRef={inputRef}
    isOpen={suggestions.length > 0}
    isNonModal
    hideArrow
    placement="bottom start"
    style={{ width: "var(--trigger-width)" }}
    trigger="MenuTrigger"
  >
        <Menu items={suggestions}>
          {(section) => <MenuSection>
              <Header>{section.name}</Header>
              <Collection items={section.items}>
                {(item) => <MenuItem
    id={section.name + "-" + item}
    onAction={() => {
      setValue(
        (value2) => value2.replaceRangeWithSegments(
          { index: value2.caretPosition.index, offset: 0 },
          value2.caretPosition,
          [{ type: "token", text: section.name + ": " + item }],
          false
        )
      );
    }}
  >
                    {item}
                  </MenuItem>}
              </Collection>
            </MenuSection>}
        </Menu>
      </Popover>
    </Autocomplete>;
}

export default Example;
