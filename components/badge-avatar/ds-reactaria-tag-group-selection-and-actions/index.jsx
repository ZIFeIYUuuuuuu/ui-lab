import React from "react";
"use client";
import { TagGroup, Tag } from "../../_shared/react-aria-starter/TagGroup.jsx";
import { useState } from "react";
function Example(props) {
  let [selected, setSelected] = useState(/* @__PURE__ */ new Set());
  return <div>
      <TagGroup
    {...props}
    label="Amenities"
    {...{ selectionMode: "multiple" }}
    selectedKeys={selected}
    onSelectionChange={setSelected}
  >
        <Tag id="laundry">Laundry</Tag>
        <Tag id="fitness">Fitness center</Tag>
        <Tag id="parking" isDisabled>Parking</Tag>
        <Tag id="pool">Swimming pool</Tag>
        <Tag id="breakfast">Breakfast</Tag>
      </TagGroup>
      <p>Current selection: {selected === "all" ? "all" : [...selected].join(", ")}</p>
    </div>;
}

export default Example;
