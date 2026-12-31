import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp.2025
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/fluid-text-input/index.js";
import "@carbon/web-components/es/components/toggle-tip/toggletip.js";
import "@carbon/web-components/es/components/fluid-text-input/fluid-text-input.js";
import "@carbon/web-components/es/components/fluid-text-input/fluid-text-input-skeleton.js";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
const args = {
  placeholder: "Placeholder text",
  invalid: false,
  invalidText: "Error message that is really long can wrap to more lines but should not be excessively long.",
  disabled: false,
  labelText: "Label",
  enableCounter: false,
  maxCount: 500,
  readonly: false,
  value: "",
  warn: false,
  warnText: "Warning message that is really long can wrap to more lines but should not be excessively long."
};
const renderTextInput = ({
  disabled,
  enableCounter,
  invalid,
  invalidText,
  labelText,
  maxCount,
  onClick,
  onInput,
  placeholder,
  readonly,
  value,
  warn,
  warnText
}, labelSlot) => html`
  <cds-fluid-text-input
    ?disabled="${disabled}"
    ?enable-counter="${enableCounter}"
    id="input-1"
    ?invalid="${invalid}"
    invalid-text="${ifDefined(invalidText)}"
    label="${ifDefined(labelText)}"
    max-count="${ifDefined(maxCount)}"
    placeholder="${ifDefined(placeholder)}"
    ?readonly="${readonly}"
    value="${ifDefined(value)}"
    ?warn="${warn}"
    warn-text="${ifDefined(warnText)}"
    @click="${onClick}"
    @input="${onInput}">
    ${labelSlot}
  </cds-fluid-text-input>
`;
const initialArguments = args;
const exampleTemplate = (textInputArgs) => html`
    ${renderTextInput(
    textInputArgs,
    html`<cds-toggletip autoalign="true" slot="label-text">
        Label
        <p slot="body-text">Additional field information here.</p>
      </cds-toggletip>`
  )}
  `;

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
