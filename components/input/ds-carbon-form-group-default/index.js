import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2019, 2025
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/form-group/index.js";
import "@carbon/web-components/es/components/text-input/index.js";
import "@carbon/web-components/es/components/stack/index.js";
import "@carbon/web-components/es/components/radio-button/index.js";
import "@carbon/web-components/es/components/button/index.js";
import "@carbon/web-components/es/components/ai-label/index.js";
import "@carbon/web-components/es/components/combo-box/index.js";
import "@carbon/web-components/es/components/date-picker/index.js";
import "@carbon/web-components/es/components/dropdown/index.js";
import "@carbon/web-components/es/components/form/index.js";
import "@carbon/web-components/es/components/icon-button/index.js";
import "@carbon/web-components/es/components/multi-select/index.js";
import "@carbon/web-components/es/components/number-input/index.js";
import "@carbon/web-components/es/components/select/index.js";
import "@carbon/web-components/es/components/textarea/index.js";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
const args = {
  invalid: false,
  legendId: "form-group-1",
  legendText: "FormGroup Legend",
  message: false,
  messageText: "Form group message"
};
const initialArguments = args;
const exampleTemplate = (args2) => {
    const { invalid, legendId, legendText, message, messageText } = args2 ?? {};
    return html`
      <cds-form-group
        ?invalid="${invalid}"
        legend-id="${ifDefined(legendId)}"
        legend-text="${ifDefined(legendText)}"
        ?message="${message}"
        message-text="${ifDefined(messageText)}">
        <cds-stack gap="7">
          <cds-text-input label="First Name"> </cds-text-input>
          <cds-text-input label="Last Name"> </cds-text-input>
          <cds-radio-button-group
            legend-text="Radio button heading"
            name="radio-button-group"
            value="radio-1">
            <cds-radio-button
              label-text="Option 1"
              value="radio-1"
              id="radio-1"></cds-radio-button>
            <cds-radio-button
              label-text="Option 2"
              value="radio-2"
              id="radio-2"></cds-radio-button>
            <cds-radio-button
              label-text="Option 3"
              value="radio-3"
              id="radio-3"></cds-radio-button>
          </cds-radio-button-group>
          <cds-form-item> <cds-button>Submit</cds-button></cds-form-item>
        </cds-stack>
      </cds-form-group>
    `;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
