import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/data-table/index.js";
import { html } from "lit";
import { TABLE_SIZE } from "@carbon/web-components/es/components/data-table/table.js";
const headers = [
  "Name",
  "Protocol",
  "Port",
  "Rule",
  "Attached groups",
  "Status"
];
const defaultArgs = {
  columnCount: 5,
  rowCount: 5,
  showHeader: true,
  showToolbar: true,
  size: TABLE_SIZE.LG,
  toolbarLabel: "data table toolbar",
  zebra: false
};
const initialArguments = defaultArgs;
const exampleTemplate = ({
    columnCount,
    rowCount,
    showHeader,
    showToolbar,
    size,
    toolbarLabel,
    zebra
  }) => {
    const dynamicHeaders = headers.slice(0, columnCount);
    return html`
      <div style="width: 800px">
        <cds-table-skeleton
          .headers=${dynamicHeaders}
          column-count=${columnCount}
          row-count=${rowCount}
          ?show-header=${showHeader}
          ?show-toolbar=${showToolbar}
          size=${size}
          toolbar-label=${toolbarLabel}
          ?zebra=${zebra}>
        </cds-table-skeleton>
      </div>
    `;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
