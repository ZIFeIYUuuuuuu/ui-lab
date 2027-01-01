import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2019, 2025
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/toggle/index.js";
import "@carbon/web-components/es/components/stack/index.js";
import { html } from "lit";

const initialArguments = {};
const exampleTemplate = () => html`
    <cds-stack gap="7">
      <cds-toggle id="toggle-4" label-text="Label"></cds-toggle>
      <cds-toggle id="toggle-5" label-text="Label" hideLabel></cds-toggle>

      <div>
        <div id="toggle-6-label" style="margin-block-end: 0.5rem;">
          Internal aria-label toggle
        </div>
        <cds-toggle aria-labelledby="toggle-6-label" id="toggle-6"></cds-toggle>
      </div>

      <div>
        <label
          id="toggle-7-label"
          for="toggle-7"
          style="display: block; margin-block-end: 0.5rem;">
          External toggle label
        </label>
        <cds-toggle aria-labelledby="toggle-7-label" id="toggle-7"></cds-toggle>
      </div>
    </cds-stack>
  `;

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
