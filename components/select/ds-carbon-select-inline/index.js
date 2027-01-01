import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2020, 2024
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/select/index.js";
import "@carbon/web-components/es/components/form/form-item.js";
import "@carbon/web-components/es/components/layer/index.js";
import "@carbon/web-components/es/components/ai-label/index.js";
import "@carbon/web-components/es/components/icon-button/index.js";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { INPUT_SIZE } from "@carbon/web-components/es/components/text-input/text-input.js";
const sharedArgs = {
  disabled: false,
  helperText: "Select the region where your resources will be hosted.",
  hideLabel: false,
  id: "select",
  inline: false,
  invalid: false,
  invalidText: "Select a deployment region.",
  labelStylesDisable: false,
  labelText: "Deployment region",
  name: "deployment-region",
  placeholder: "",
  size: INPUT_SIZE.MEDIUM,
  readOnly: false,
  warn: false,
  warnText: "This region has limited availability.",
  value: ""
};
const selectItems = html`
  <cds-select-item value="">Choose a region</cds-select-item>
  <cds-select-item value="us-south">Dallas (us-south)</cds-select-item>
  <cds-select-item value="us-east">Washington, DC (us-east)</cds-select-item>
  <cds-select-item value="eu-de">Frankfurt (eu-de)</cds-select-item>
  <cds-select-item value="au-syd">Sydney (au-syd)</cds-select-item>
`;
const initialArguments = {
    ...sharedArgs,
    inline: true
  };
const exampleTemplate = (args) => {
    const {
      disabled,
      helperText,
      hideLabel,
      id,
      inline,
      invalid,
      invalidText,
      labelStylesDisable,
      labelText,
      name,
      placeholder,
      size,
      readOnly,
      warn,
      warnText,
      value,
      onInput
    } = args ?? {};
    return html`
      <cds-form-item>
        <cds-select
          id="${id}"
          ?inline="${inline}"
          ?disabled="${disabled}"
          helper-text="${ifDefined(helperText)}"
          ?hide-label="${hideLabel}"
          ?invalid="${invalid}"
          invalid-text="${ifDefined(invalidText)}"
          ?label-styles-disable="${labelStylesDisable}"
          label-text="${ifDefined(labelText)}"
          name="${ifDefined(name)}"
          placeholder="${ifDefined(placeholder)}"
          size="${ifDefined(size)}"
          ?readonly="${readOnly}"
          ?warn="${warn}"
          warn-text="${ifDefined(warnText)}"
          value="${ifDefined(value)}"
          @cds-select-selected="${onInput}">
          ${selectItems}
        </cds-select>
      </cds-form-item>
    `;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
