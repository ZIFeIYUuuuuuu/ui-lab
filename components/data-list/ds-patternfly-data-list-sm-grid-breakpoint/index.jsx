import React from "react";
import { DataList } from "@patternfly/react-core/dist/esm/components/DataList/DataList.js";
import { DataListItem } from "@patternfly/react-core/dist/esm/components/DataList/DataListItem.js";
import { DataListItemRow } from "@patternfly/react-core/dist/esm/components/DataList/DataListItemRow.js";
import { DataListItemCells } from "@patternfly/react-core/dist/esm/components/DataList/DataListItemCells.js";
import { DataListCell } from "@patternfly/react-core/dist/esm/components/DataList/DataListCell.js";
export const DataListSmGridBreakpoint = () => <DataList aria-label="Small grid breakpoint list example" gridBreakpoint="sm">
    <DataListItem aria-labelledby="sm-grid-item1">
      <DataListItemRow>
        <DataListItemCells
  dataListCells={[
    <DataListCell key="primary content">
              <span id="sm-grid-item1">Primary content</span>
            </DataListCell>,
    <DataListCell key="secondary content">
              Really really really really really really really really really really really really really really long
              description that should be truncated before it ends
            </DataListCell>
  ]}
/>
      </DataListItemRow>
    </DataListItem>
  </DataList>;

export default DataListSmGridBreakpoint;
