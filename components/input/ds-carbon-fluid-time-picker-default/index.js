import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/fluid-time-picker/index.js";
import "@carbon/web-components/es/components/toggle-tip/toggletip.js";
import "@carbon/web-components/es/components/select/select-item.js";
import "@carbon/web-components/es/components/fluid-time-picker/fluid-time-picker.js";
import "@carbon/web-components/es/components/fluid-time-picker/fluid-time-picker-select.js";
import "@carbon/web-components/es/components/fluid-time-picker/fluid-time-picker-skeleton.js";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
const args = {
  disabled: false,
  hideLabel: false,
  invalid: false,
  invalidText: "Error message goes here",
  labelText: "Time",
  placeholder: "hh:mm",
  maxLength: 5,
  name: "time",
  pattern: "[0-9]{1,2}:[0-9]{2}",
  readOnly: false,
  required: false,
  size: "md",
  value: "",
  warning: false,
  warningText: "Warning message goes here"
};
const toggletipLabel = html`
  <cds-toggletip slot="label-text" alignment="top-left" autoalign="true">
    Clock
    <p slot="body-text">Additional field information here.</p>
  </cds-toggletip>
`;
const initialArguments = args;
const exampleTemplate = ({
    disabled,
    hideLabel,
    invalid,
    invalidText,
    labelText,
    placeholder,
    maxLength,
    name,
    onInput,
    pattern,
    readOnly,
    required,
    size,
    value,
    warning,
    warningText
  }) => html`
    <div style="width:350px;">
      <cds-fluid-time-picker
        id="time-picker-1"
        ?disabled="${disabled}"
        ?hide-label="${hideLabel}"
        ?invalid="${invalid}"
        invalid-text="${ifDefined(invalidText)}"
        label-text="${ifDefined(labelText)}"
        placeholder="${ifDefined(placeholder)}"
        max-length="${ifDefined(maxLength)}"
        name="${ifDefined(name)}"
        pattern="${ifDefined(pattern)}"
        ?readonly="${readOnly}"
        ?required="${required}"
        size="${ifDefined(size)}"
        value="${ifDefined(value)}"
        ?warning="${warning}"
        warning-text="${ifDefined(warningText)}"
        @input="${onInput}">
        <cds-fluid-time-picker-select id="select-1" default-value="am">
          ${toggletipLabel}
          <cds-select-item value="am" selected="true">AM</cds-select-item>
          <cds-select-item value="pm">PM</cds-select-item>
        </cds-fluid-time-picker-select>
        <cds-fluid-time-picker-select
          id="select-2"
          label-text="Timezone"
          default-value="et">
          <cds-select-item value="et" selected="true"
            >Eastern Time (ET)</cds-select-item
          >
          <cds-select-item value="ct">Central Time (CT)</cds-select-item>
          <cds-select-item value="mt">Mountain Time (MT)</cds-select-item>
          <cds-select-item value="pt">Pacific Time (PT)</cds-select-item>
        </cds-fluid-time-picker-select>
      </cds-fluid-time-picker>
      <br />
      <br />
      <cds-fluid-time-picker
        id="time-picker-2"
        label-text="${ifDefined(labelText)}"
        placeholder="${ifDefined(placeholder)}"
        max-length="${ifDefined(maxLength)}"
        name="${ifDefined(name)}"
        pattern="${ifDefined(pattern)}"
        ?disabled="${disabled}"
        ?hide-label="${hideLabel}"
        ?invalid="${invalid}"
        invalid-text="${ifDefined(invalidText)}"
        ?readonly="${readOnly}"
        ?required="${required}"
        size="${ifDefined(size)}"
        value="${ifDefined(value)}"
        ?warning="${warning}"
        warning-text="${ifDefined(warningText)}"
        @input="${onInput}">
        <cds-fluid-time-picker-select id="select-3" default-value="am">
          ${toggletipLabel}
          <cds-select-item value="am" selected="true">AM</cds-select-item>
          <cds-select-item value="pm">PM</cds-select-item>
        </cds-fluid-time-picker-select>
      </cds-fluid-time-picker>
    </div>
  `;

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
