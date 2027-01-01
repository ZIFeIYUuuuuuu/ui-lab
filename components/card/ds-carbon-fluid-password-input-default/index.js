import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/fluid-password-input/index.js";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
const args = {
  defaultWidth: 300,
  disabled: false,
  helperText: "",
  hideLabel: false,
  hidePasswordLabel: "Hide password",
  inline: false,
  invalid: false,
  invalidText: "Error message that is really long can wrap to more lines but should not be excessively long.",
  labelText: "Label",
  placeholder: "Placeholder text",
  readOnly: false,
  showPasswordLabel: "Show password",
  size: "md",
  tooltipAlignment: "end",
  tooltipPosition: "bottom",
  type: "password",
  value: "",
  warn: false,
  warnText: "Warning message that is really long can wrap to more lines but should not be excessively long."
};
const initialArguments = args;
const exampleTemplate = ({
    defaultWidth,
    disabled,
    helperText,
    hideLabel,
    hidePasswordLabel,
    inline,
    invalid,
    invalidText,
    labelText,
    onInput,
    placeholder,
    readOnly,
    showPasswordLabel,
    size,
    tooltipAlignment,
    tooltipPosition,
    type,
    value,
    warn,
    warnText
  }) => html`
    <div style="width: ${defaultWidth}px;">
      <cds-fluid-password-input
        ?disabled="${disabled}"
        helper-text="${ifDefined(helperText)}"
        ?hide-label="${hideLabel}"
        hide-password-label="${ifDefined(hidePasswordLabel)}"
        ?inline="${inline}"
        ?invalid="${invalid}"
        invalid-text="${ifDefined(invalidText)}"
        label="${ifDefined(labelText)}"
        placeholder="${ifDefined(placeholder)}"
        .readOnly="${readOnly}"
        show-password-label="${ifDefined(showPasswordLabel)}"
        size="${ifDefined(size)}"
        tooltip-alignment="${ifDefined(tooltipAlignment)}"
        tooltip-position="${ifDefined(tooltipPosition)}"
        type="${ifDefined(type)}"
        value="${ifDefined(value)}"
        ?warn="${warn}"
        warn-text="${ifDefined(warnText)}"
        @input="${onInput}">
      </cds-fluid-password-input>
    </div>
  `;

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
