import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/textarea/index.js";
import "@carbon/web-components/es/components/form/form-item.js";
import "@carbon/web-components/es/components/ai-label/index.js";
import "@carbon/web-components/es/components/icon-button/index.js";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
const args = {
  cols: 0,
  counterMode: "",
  disabled: false,
  enableCounter: true,
  helperText: "TextArea helper text",
  hideLabel: false,
  invalid: false,
  invalidText: "Error message that is really long can wrap to more lines but should not be excessively long.",
  label: "TextArea label",
  maxCount: 500,
  onInput: () => {
  },
  placeholder: "",
  readonly: false,
  rows: 4,
  value: "",
  warn: false,
  warnText: "This is a warning message."
};
const initialArguments = args;
const exampleTemplate = ({
    cols,
    counterMode,
    disabled,
    enableCounter,
    helperText,
    hideLabel,
    invalid,
    invalidText,
    label,
    maxCount,
    onInput,
    placeholder,
    readonly,
    rows,
    value,
    warn,
    warnText
  }) => html`
    <cds-form-item>
      <cds-textarea
        ?enable-counter="${enableCounter}"
        counter-mode="${ifDefined(counterMode)}"
        helper-text="${ifDefined(helperText)}"
        ?hide-label="${hideLabel}"
        ?invalid="${invalid}"
        invalid-text="${ifDefined(invalidText)}"
        label="${ifDefined(label)}"
        ?readonly="${readonly}"
        value="${ifDefined(value)}"
        ?warn="${warn}"
        warn-text="${ifDefined(warnText)}"
        ?disabled="${disabled}"
        max-count="${ifDefined(maxCount)}"
        placeholder="${ifDefined(placeholder)}"
        @input="${onInput}"
        rows="${ifDefined(rows)}"
        cols="${ifDefined(cols)}">
        ${value}
      </cds-textarea>
    </cds-form-item>
  `;

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
