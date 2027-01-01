import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2025
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/fluid-select/index.js";
import "@carbon/web-components/es/components/form/form-item.js";
import "@carbon/web-components/es/components/ai-label/index.js";
import "@carbon/web-components/es/components/icon-button/index.js";
import "@carbon/web-components/es/components/select/select-item.js";
import "@carbon/web-components/es/components/toggle-tip/toggletip.js";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
const args = {
  defaultWidth: 400,
  disabled: false,
  invalid: false,
  invalidText: "Error message that is really long can wrap to more lines but should not be excessively long",
  id: "select-1",
  labelText: "Select an option",
  name: "fluid-select",
  readOnly: false,
  value: "",
  warn: false,
  warnText: "Warning message that is really long can wrap to more lines but should not be excessively long."
};
const initialArguments = args;
const exampleTemplate = ({
    defaultWidth,
    disabled,
    id,
    invalid,
    invalidText,
    name,
    readOnly,
    warn,
    warnText,
    value,
    onInput
  }) => {
    return html`
      <div style="width:${defaultWidth}px;">
        <cds-fluid-select
          id="${id}"
          ?disabled="${disabled}"
          ?invalid="${invalid}"
          invalid-text="${ifDefined(invalidText)}"
          name="${ifDefined(name)}"
          ?readonly="${readOnly}"
          ?warn="${warn}"
          warn-text="${ifDefined(warnText)}"
          value="${ifDefined(value)}"
          @cds-select-selected="${onInput}">
          <cds-toggletip autoAlign="true" slot="label-text">
            Label
            <p slot="body-text">Additional field information here.</p>
          </cds-toggletip>
          <cds-select-item
            value="An example option that is really long to show what should be done to handle long text"
            >An example option that is really long to show what should be done
            to handle long text</cds-select-item
          >
          <cds-select-item value="option-1">Option 1</cds-select-item>
          <cds-select-item value="option-2">Option 2</cds-select-item>
          <cds-select-item value="option-3">Option 3</cds-select-item>
          <cds-select-item value="option-4">Option 4</cds-select-item>
        </cds-fluid-select>
        <div></div>
      </div>
    `;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
