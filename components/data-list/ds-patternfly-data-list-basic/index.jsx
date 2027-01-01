import React from "react";
import { DataList } from "@patternfly/react-core/dist/esm/components/DataList/DataList.js";
import { DataListItem } from "@patternfly/react-core/dist/esm/components/DataList/DataListItem.js";
import { DataListItemRow } from "@patternfly/react-core/dist/esm/components/DataList/DataListItemRow.js";
import { DataListItemCells } from "@patternfly/react-core/dist/esm/components/DataList/DataListItemCells.js";
import { DataListCell } from "@patternfly/react-core/dist/esm/components/DataList/DataListCell.js";
export const DataListBasic = () => <DataList aria-label="Simple data list example">
    <DataListItem aria-labelledby="simple-item1">
      <DataListItemRow>
        <DataListItemCells
  dataListCells={[
    <DataListCell key="primary content">
              <span id="simple-item1">Primary content</span>
            </DataListCell>,
    <DataListCell key="secondary content">Secondary content</DataListCell>
  ]}
/>
      </DataListItemRow>
    </DataListItem>
    <DataListItem aria-labelledby="simple-item2">
      <DataListItemRow>
        <DataListItemCells
  dataListCells={[
    <DataListCell isFilled={false} key="secondary content fill">
              <span id="simple-item2">Secondary content (pf-m-no-fill)</span>
            </DataListCell>,
    <DataListCell isFilled={false} alignRight key="secondary content align">
              Secondary content (pf-m-align-right pf-m-no-fill)
            </DataListCell>
  ]}
/>
      </DataListItemRow>
    </DataListItem>
  </DataList>;

export default DataListBasic;
