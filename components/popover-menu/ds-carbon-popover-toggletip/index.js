import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/popover/index.js";
import "@carbon/web-components/es/components/toggle-tip/index.js";
import "@carbon/web-components/es/components/ai-label/index.js";
import "@carbon/web-components/es/components/icon-button/index.js";
import "@carbon/web-components/es/components/data-table/index.js";
import "@carbon/web-components/es/components/link/index.js";
import { html } from "lit";
import { POPOVER_ALIGNMENT } from "@carbon/web-components/es/components/popover/defs.js";

const initialArguments = {
    alignment: POPOVER_ALIGNMENT.BOTTOM,
    bodyText: `Lorem ipsum dolor sit amet, di os consectetur adipiscing elit,
    sed do eiusmod tempor incididunt ut fsil labore et dolore magna aliqua.`
  };
const exampleTemplate = (args) => {
    const { alignment, bodyText } = args ?? {};
    return html`
      <cds-toggletip autoalign alignment="${alignment}">
        Toggletip label

        <p slot="body-text">${bodyText}</p>
        <cds-link slot="actions">Test</cds-link>
        <cds-button slot="actions">Button</cds-button>
      </cds-toggletip>
    `;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
