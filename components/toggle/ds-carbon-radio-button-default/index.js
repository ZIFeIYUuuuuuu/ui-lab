import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/radio-button/index.js";
import "@carbon/web-components/es/components/ai-label/index.js";
import "@carbon/web-components/es/components/icon-button/index.js";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { RADIO_BUTTON_LABEL_POSITION } from "@carbon/web-components/es/components/radio-button/radio-button.js";
import { RADIO_BUTTON_ORIENTATION } from "@carbon/web-components/es/components/radio-button/radio-button-group.js";
const radioButtonOptions = [
  { label: "Radio button label", value: "radio-1" },
  { label: "Radio button label", value: "radio-2" },
  { label: "Radio button label", value: "radio-3" }
];
const groupArgs = {
  disabled: false,
  readOnly: false,
  helperText: "Helper text",
  invalid: false,
  invalidText: "Invalid selection",
  labelPosition: RADIO_BUTTON_LABEL_POSITION.RIGHT,
  orientation: RADIO_BUTTON_ORIENTATION.HORIZONTAL,
  legendText: "Radio Button group",
  name: "radio-group",
  required: false,
  value: radioButtonOptions[1].value,
  warn: false,
  warnText: "Please notice the warning",
  hideLabel: false,
  labelText: radioButtonOptions[0].label
};
const initialArguments = groupArgs;
const exampleTemplate = (args) => {
    const {
      disabled,
      readOnly,
      helperText,
      invalid,
      invalidText,
      labelPosition,
      orientation,
      name,
      value = "radio-2",
      warn,
      warnText,
      onChange,
      hideLabel,
      labelText,
      required = false,
      legendText
    } = args ?? {};
    return html`
      <cds-radio-button-group
        ?readOnly="${readOnly}"
        ?disabled="${disabled}"
        helper-text="${ifDefined(helperText)}"
        ?invalid="${invalid}"
        invalid-text="${ifDefined(invalidText)}"
        label-position="${ifDefined(labelPosition)}"
        legend-text="${ifDefined(legendText)}"
        orientation="${ifDefined(orientation)}"
        name="${ifDefined(name)}"
        value="${ifDefined(value)}"
        ?required="${required}"
        ?warn="${warn}"
        warn-text="${ifDefined(warnText)}"
        @cds-radio-button-group-changed="${onChange}">
        <cds-radio-button
          ?hide-label="${hideLabel}"
          label-text="${ifDefined(labelText)}"
          value="radio-1"></cds-radio-button>
        <cds-radio-button
          ?hide-label="${hideLabel}"
          label-text="${ifDefined(labelText)}"
          value="radio-2"></cds-radio-button>
        <cds-radio-button
          ?hide-label="${hideLabel}"
          label-text="${ifDefined(labelText)}"
          value="radio-3"></cds-radio-button>
      </cds-radio-button-group>
    `;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
