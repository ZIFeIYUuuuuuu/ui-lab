import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2025, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/fluid-number-input/index.js";
import "@carbon/web-components/es/components/toggle-tip/toggletip.js";
import "@carbon/web-components/es/components/fluid-number-input/fluid-number-input.js";
import "@carbon/web-components/es/components/fluid-number-input/fluid-number-input-skeleton.js";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
const args = {
  defaultWidth: 400,
  allowEmpty: false,
  disableWheel: false,
  disabled: false,
  hideSteppers: false,
  iconDescription: "Adjust number",
  inputMode: "decimal",
  invalid: false,
  invalidText: "Error message that is really long can wrap to more lines but should not be excessively long.",
  label: "Label",
  locale: "en-US",
  readOnly: false,
  value: 50,
  warn: false,
  warnText: "Warning message that is really long can wrap to more lines but should not be excessively long.",
  min: 0,
  max: 100,
  step: 1,
  type: "number"
};
const initialArguments = args;
const exampleTemplate = (args2) => {
    const {
      allowEmpty,
      disableWheel,
      disabled,
      hideSteppers,
      iconDescription,
      inputMode,
      defaultWidth,
      invalid,
      invalidText,
      label,
      locale,
      readOnly,
      warn,
      warnText,
      value,
      min,
      max,
      step,
      type,
      onInput
    } = args2 ?? {};
    return html`
      <div style="width: ${defaultWidth}px;">
        <cds-fluid-number-input
          ?allow-empty="${allowEmpty}"
          ?disable-wheel="${disableWheel}"
          ?invalid="${invalid}"
          invalid-text="${ifDefined(invalidText)}"
          label="${ifDefined(label)}"
          ?hide-steppers="${hideSteppers}"
          icon-description="${ifDefined(iconDescription)}"
          input-mode="${ifDefined(inputMode)}"
          locale="${ifDefined(locale)}"
          ?readonly="${readOnly}"
          value="${ifDefined(value)}"
          ?warn="${warn}"
          warn-text="${ifDefined(warnText)}"
          ?disabled="${disabled}"
          min="${ifDefined(min)}"
          max="${ifDefined(max)}"
          step="${ifDefined(step)}"
          type="${ifDefined(type)}"
          @input="${onInput}">
          <cds-toggletip autoalign slot="label-text">
            ${label}
            <p slot="body-text">Additional field information here.</p>
          </cds-toggletip>
        </cds-fluid-number-input>
      </div>
    `;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
