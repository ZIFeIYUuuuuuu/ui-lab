import React from "react";
"use client";
import { Autocomplete, useFilter } from "react-aria-components/Autocomplete";
import { TagGroup, Tag } from "../../_shared/react-aria-starter/TagGroup.jsx";
import { SearchField } from "../../_shared/react-aria-starter/SearchField.jsx";
function Example() {
  let { contains } = useFilter({ sensitivity: "base" });
  return <Autocomplete filter={contains}>

      <SearchField
    label="Interests"
    placeholder="Filter tags"
    style={{ width: 250, marginBottom: 16 }}
  />
      <TagGroup
    aria-label="Interest tags"
    selectionMode="multiple"
    renderEmptyState={() => "No results."}
    style={{ width: 250 }}
  >
        <Tag>News</Tag>
        <Tag>Travel</Tag>
        <Tag>Shopping</Tag>
        <Tag>Business</Tag>
        <Tag>Entertainment</Tag>
        <Tag>Food</Tag>
        <Tag>Technology</Tag>
        <Tag>Health</Tag>
        <Tag>Science</Tag>
      </TagGroup>
    </Autocomplete>;
}

export default Example;
