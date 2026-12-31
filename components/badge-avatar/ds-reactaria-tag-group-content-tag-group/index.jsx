import React from "react";
"use client";
import { TagGroup, Tag } from "../../_shared/react-aria-starter/TagGroup.jsx";
import { useListData } from "react-aria-components/useListData";
function Example() {
  let list = useListData({
    initialItems: [
      { id: 1, name: "News" },
      { id: 2, name: "Travel" },
      { id: 3, name: "Gaming" },
      { id: 4, name: "Shopping" }
    ]
  });
  return <TagGroup
    label="Categories"
    items={list.items}
    onRemove={(keys) => list.remove(...keys)}
    renderEmptyState={() => <div>No categories</div>}
  >

      {(item) => <Tag>{item.name}</Tag>}
    </TagGroup>;
}

export default Example;
