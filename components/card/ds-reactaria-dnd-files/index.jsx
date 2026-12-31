import React from "react";
"use client";
import { GridList, GridListItem, Text } from "../../_shared/react-aria-starter/GridList.jsx";
import { useDragAndDrop, isFileDropItem } from "react-aria-components/useDragAndDrop";
import { useState } from "react";
function DroppableGridList() {
  let [items, setItems] = useState([]);
  let { dragAndDropHooks } = useDragAndDrop({
    acceptedDragTypes: ["image/jpeg", "image/png"],
    async onRootDrop(e) {
      let items2 = await Promise.all(
        e.items.filter(isFileDropItem).map(async (item) => ({
          id: Math.random(),
          url: URL.createObjectURL(await item.getFile()),
          name: item.name
        }))
      );
      setItems(items2);
    }
  });
  return <GridList
    aria-label="Droppable list"
    items={items}
    dragAndDropHooks={dragAndDropHooks}
    renderEmptyState={() => "Drop images here"}
    style={{ height: 250 }}
    data-size="small"
  >
      {(item) => <GridListItem textValue={item.name}>
          <img src={item.url} />
          <Text>{item.name}</Text>
        </GridListItem>}
    </GridList>;
}

export default DroppableGridList;
