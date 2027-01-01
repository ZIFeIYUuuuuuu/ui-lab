import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2026, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/action-set/index.js";
import "@carbon/web-components/es/components/button/index.js";
import { html } from "lit";

const initialArguments = {};
const exampleTemplate = () => html`
    <div style="padding: 2rem; background: var(--cds-layer-01);">
      <h3 style="margin-bottom: 1rem;">Action Set with Slotted Buttons</h3>
      <cds-action-set size="lg">
        <cds-button kind="secondary">Cancel</cds-button>
        <cds-button kind="primary">Submit</cds-button>
      </cds-action-set>
    </div>
  `;

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
