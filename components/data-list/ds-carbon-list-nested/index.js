import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2019, 2025
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/list/index.js";
import { html } from "lit";

const initialArguments = { nested: true };
const exampleTemplate = ({ isExpressive, native, nested }) => html`<cds-ordered-list ?is-expressive="${isExpressive}" ?native="${native}">
      <cds-list-item>
        Ordered List level 1
        <cds-ordered-list
          ?is-expressive="${isExpressive}"
          ?native="${native}"
          ?nested="${nested}">
          <cds-list-item>Ordered List level 2</cds-list-item>
          <cds-list-item>
            Ordered List level 2
            <cds-ordered-list
              ?is-expressive="${isExpressive}"
              ?native="${native}"
              ?nested="${nested}">
              <cds-list-item>Ordered List level 3</cds-list-item>
              <cds-list-item>Ordered List level 3</cds-list-item>
            </cds-ordered-list>
          </cds-list-item>
        </cds-ordered-list>
      </cds-list-item>
      <cds-list-item>Ordered List level 1</cds-list-item>
      <cds-list-item>Ordered List level 1</cds-list-item>
    </cds-ordered-list>`;

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
