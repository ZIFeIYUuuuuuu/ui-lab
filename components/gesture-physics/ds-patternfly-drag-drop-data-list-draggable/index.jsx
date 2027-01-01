import React from "react";
import { useState } from "react";
import { DataList } from "@patternfly/react-core/dist/esm/components/DataList/DataList.js";
import { DataListCell } from "@patternfly/react-core/dist/esm/components/DataList/DataListCell.js";
import { DataListCheck } from "@patternfly/react-core/dist/esm/components/DataList/DataListCheck.js";
import { DataListControl } from "@patternfly/react-core/dist/esm/components/DataList/DataListControl.js";
import { DataListItemCells } from "@patternfly/react-core/dist/esm/components/DataList/DataListItemCells.js";
import { DragDropSort } from "@patternfly/react-drag-drop";
const getItems = (count) => Array.from({ length: count }, (_, idx) => idx).map((idx) => ({
  id: `data-list-item-${idx}`,
  content: <>
        <DataListControl>
          <DataListCheck id={`check-drag-${idx}`} aria-labelledby={`item-${idx}`} name={`item-${idx}`} otherControls />
        </DataListControl>
        <DataListItemCells
    dataListCells={[
      <DataListCell key={`item-${idx}`}>
              <span id={`item-${idx}`}>{`item-${idx}`}</span>
            </DataListCell>
    ]}
  />
      </>
}));
export const DataListDraggable = (props) => {
  const [items, setItems] = useState(getItems(10));
  return <DragDropSort
    items={items}
    onDrop={(_, newItems) => {
      setItems(newItems);
    }}
    variant="DataList"
    overlayProps={{ isCompact: true }}
  >
      <DataList aria-label="draggable data list example" isCompact {...props} />
    </DragDropSort>;
};

export default DataListDraggable;
