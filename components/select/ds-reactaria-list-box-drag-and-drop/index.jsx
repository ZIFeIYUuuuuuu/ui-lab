import React from "react";
"use client";
import { ListBox, ListBoxItem } from "../../_shared/react-aria-starter/ListBox.jsx";
import { useDragAndDrop } from "react-aria-components/useDragAndDrop";
import { useListData } from "react-aria-components/useListData";
function Example() {
  let list = useListData({
    initialItems: [
      { id: 1, name: "Adobe Photoshop" },
      { id: 2, name: "Adobe XD" },
      { id: 3, name: "Adobe Dreamweaver" },
      { id: 4, name: "Adobe InDesign" },
      { id: 5, name: "Adobe Connect" }
    ]
  });
  let { dragAndDropHooks } = useDragAndDrop({
    getItems: (keys, items) => items.map((item) => ({ "text/plain": item.name })),
    onReorder(e) {
      if (e.target.dropPosition === "before") {
        list.moveBefore(e.target.key, e.keys);
      } else if (e.target.dropPosition === "after") {
        list.moveAfter(e.target.key, e.keys);
      }
    }
  });
  return <ListBox
    aria-label="Reorderable list"
    selectionMode="multiple"
    items={list.items}
    dragAndDropHooks={dragAndDropHooks}
  >
      {(item) => <ListBoxItem>{item.name}</ListBoxItem>}
    </ListBox>;
}

export default Example;
