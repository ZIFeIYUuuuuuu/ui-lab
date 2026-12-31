import React from "react";
import { DataList, DataListWrapModifier } from "@patternfly/react-core/dist/esm/components/DataList/DataList.js";
import { DataListItem } from "@patternfly/react-core/dist/esm/components/DataList/DataListItem.js";
import { DataListItemRow } from "@patternfly/react-core/dist/esm/components/DataList/DataListItemRow.js";
import { DataListItemCells } from "@patternfly/react-core/dist/esm/components/DataList/DataListItemCells.js";
import { DataListCell } from "@patternfly/react-core/dist/esm/components/DataList/DataListCell.js";
export const DataListControllingText = () => <DataList aria-label="Controlling text data list example">
    <DataListItem aria-labelledby="controlling-text-item1">
      <DataListItemRow>
        <DataListItemCells
  dataListCells={[
    <DataListCell key="primary content" wrapModifier={DataListWrapModifier.breakWord}>
              <span id="controlling-text-item1">Primary content</span>
            </DataListCell>,
    <DataListCell key="secondary content" wrapModifier={DataListWrapModifier.truncate}>
              Really really really really really really really really really really really really really really long
              description that should be truncated before it ends
            </DataListCell>
  ]}
/>
      </DataListItemRow>
    </DataListItem>
  </DataList>;

export default DataListControllingText;
