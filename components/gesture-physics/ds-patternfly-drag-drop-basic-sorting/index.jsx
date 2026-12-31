import React from "react";
import { useState } from "react";
import { DragDropSort } from "@patternfly/react-drag-drop";
export const BasicSorting = () => {
  const [items, setItems] = useState([
    { id: "basic-1", content: "one" },
    { id: "basic-2", content: "two" },
    { id: "basic-3", content: "three" }
  ]);
  return <DragDropSort
    items={items}
    onDrop={(_, newItems) => {
      setItems(newItems);
    }}
  />;
};

export default BasicSorting;
