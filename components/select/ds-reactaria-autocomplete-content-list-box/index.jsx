import React from "react";
"use client";
import { Autocomplete, useFilter } from "react-aria-components/Autocomplete";
import { ListBox, ListBoxItem } from "../../_shared/react-aria-starter/ListBox.jsx";
import { SearchField } from "../../_shared/react-aria-starter/SearchField.jsx";
function Example(props) {
  let { contains } = useFilter({ sensitivity: "base" });
  return <Autocomplete {...props} filter={contains}>

      <SearchField
    aria-label="Search tags"
    placeholder="Search tags"
    style={{ width: 250, marginBottom: 8 }}
  />
      <ListBox
    aria-label="Tags"
    selectionMode="multiple"
    renderEmptyState={() => "No results."}
    style={{ height: 200 }}
  >
        <ListBoxItem>News</ListBoxItem>
        <ListBoxItem>Travel</ListBoxItem>
        <ListBoxItem>Shopping</ListBoxItem>
        <ListBoxItem>Business</ListBoxItem>
        <ListBoxItem>Entertainment</ListBoxItem>
        <ListBoxItem>Food</ListBoxItem>
        <ListBoxItem>Technology</ListBoxItem>
        <ListBoxItem>Health</ListBoxItem>
        <ListBoxItem>Science</ListBoxItem>
      </ListBox>
    </Autocomplete>;
}

export default Example;
