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
const selectionRows = [
  {
    environment: "Production",
    region: "Frankfurt",
    purpose: "Runs customer-facing services"
  },
  {
    environment: "Staging",
    region: "Dallas",
    purpose: "Validates releases before deployment"
  },
  {
    environment: "Development",
    region: "London",
    purpose: "Supports feature development and integration"
  },
  {
    environment: "Disaster recovery",
    region: "Sydney",
    purpose: "Provides a standby recovery environment"
  }
];
const initialArguments = {
    ariaLabel: "Deployment environments",
    condensed: false,
    hasSelection: true
  };
const exampleTemplate = ({ ariaLabel, condensed, hasSelection }) => {
    const selectionName = "structured-list-selection";
    return html`
      <cds-structured-list
        aria-label=${ifDefined(ariaLabel)}
        selection-name=${ifDefined(hasSelection ? selectionName : void 0)}
        ?condensed=${condensed}>
        <cds-structured-list-head>
          <cds-structured-list-header-row>
            <cds-structured-list-header-cell>
              Environment
            </cds-structured-list-header-cell>
            <cds-structured-list-header-cell>
              Region
            </cds-structured-list-header-cell>
            <cds-structured-list-header-cell>
              Purpose
            </cds-structured-list-header-cell>
          </cds-structured-list-header-row>
        </cds-structured-list-head>
        <cds-structured-list-body>
          ${selectionRows.map(
      (row, index) => html` <cds-structured-list-row
                selection-value=${`structured-list-selection-${index}`}>
                <cds-structured-list-cell>
                  ${row.environment}
                </cds-structured-list-cell>
                <cds-structured-list-cell>
                  ${row.region}
                </cds-structured-list-cell>
                <cds-structured-list-cell>
                  ${row.purpose}
                </cds-structured-list-cell>
              </cds-structured-list-row>`
    )}
        </cds-structured-list-body>
      </cds-structured-list>
    `;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
