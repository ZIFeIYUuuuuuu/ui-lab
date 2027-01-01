import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2019, 2025
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/structured-list/index.js";
import "@carbon/web-components/es/components/structured-list/structured-list.js";
import "@carbon/web-components/es/components/structured-list/structured-list-head.js";
import "@carbon/web-components/es/components/structured-list/structured-list-header-row.js";
import "@carbon/web-components/es/components/structured-list/structured-list-header-cell.js";
import "@carbon/web-components/es/components/structured-list/structured-list-body.js";
import "@carbon/web-components/es/components/structured-list/structured-list-row.js";
import "@carbon/web-components/es/components/structured-list/structured-list-cell.js";
import "@carbon/web-components/es/components/structured-list/structured-list-header-cell-skeleton.js";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
const defaultArgs = {
  ariaLabel: "Service status",
  condensed: false,
  flush: false,
  hasSelection: false
};
const initialArguments = defaultArgs;
const exampleTemplate = ({ ariaLabel, condensed, flush, hasSelection }) => {
    const selectionName = !hasSelection ? void 0 : "structured-list-selection";
    const selectionValues = !hasSelection ? [] : [
      "structured-list-selection-0",
      "structured-list-selection-1",
      "structured-list-selection-2"
    ];
    return html`
      <cds-structured-list
        aria-label=${ifDefined(ariaLabel)}
        selection-name=${ifDefined(selectionName)}
        ?condensed=${condensed}
        ?flush=${flush}>
        <cds-structured-list-head>
          <cds-structured-list-header-row>
            <cds-structured-list-header-cell>
              Service
            </cds-structured-list-header-cell>
            <cds-structured-list-header-cell>
              Status
            </cds-structured-list-header-cell>
            <cds-structured-list-header-cell>
              Description
            </cds-structured-list-header-cell>
          </cds-structured-list-header-row>
        </cds-structured-list-head>
        <cds-structured-list-body>
          <cds-structured-list-row
            selection-value=${ifDefined(selectionValues[0])}>
            <cds-structured-list-cell>API gateway</cds-structured-list-cell>
            <cds-structured-list-cell>Online</cds-structured-list-cell>
            <cds-structured-list-cell>
              Routes and secures application traffic across environments.
            </cds-structured-list-cell>
          </cds-structured-list-row>
          <cds-structured-list-row
            selection-value=${ifDefined(selectionValues[1])}>
            <cds-structured-list-cell>Data warehouse</cds-structured-list-cell>
            <cds-structured-list-cell>Maintenance</cds-structured-list-cell>
            <cds-structured-list-cell>
              Scheduled maintenance begins Friday at 22:00 UTC.
            </cds-structured-list-cell>
          </cds-structured-list-row>
        </cds-structured-list-body>
      </cds-structured-list>
    `;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
