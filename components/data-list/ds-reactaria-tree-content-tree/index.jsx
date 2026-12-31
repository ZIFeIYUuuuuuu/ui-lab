import React from "react";
"use client";
import { Tree, TreeItem } from "../../_shared/react-aria-starter/Tree.jsx";
import { Collection } from "react-aria-components/Collection";
let items = [
  { id: 1, title: "Documents", type: "directory", children: [
    { id: 2, title: "Project", type: "directory", children: [
      { id: 3, title: "Weekly Report", type: "file", children: [] },
      { id: 4, title: "Budget", type: "file", children: [] }
    ] }
  ] },
  { id: 5, title: "Photos", type: "directory", children: [
    { id: 6, title: "Image 1", type: "file", children: [] },
    { id: 7, title: "Image 2", type: "file", children: [] }
  ] }
];
export default function Example(){return (<Tree
  aria-label="Files"
  defaultExpandedKeys={[1, 4]}
  items={items}
  selectionMode="multiple"
>
  {function renderItem(item) {
  return <TreeItem title={item.title}>

        {
    /* recursively render children */
  }
        <Collection items={item.children}>
          {renderItem}
        </Collection>

      </TreeItem>;
}}
</Tree>);}
