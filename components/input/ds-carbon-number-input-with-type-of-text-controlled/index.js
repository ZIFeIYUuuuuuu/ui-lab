import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/number-input/index.js";
import "@carbon/web-components/es/components/number-input/number-input.js";
import "@carbon/web-components/es/components/number-input/number-input-skeleton.js";
import "@carbon/web-components/es/components/form/form-item.js";
import "@carbon/web-components/es/components/ai-label/index.js";
import "@carbon/web-components/es/components/icon-button/index.js";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { INPUT_SIZE } from "@carbon/web-components/es/components/text-input/text-input.js";
const reusableProps = {
  min: -1e8,
  max: 1e8
};
const args = {
  allowEmpty: false,
  decrementButtonDescription: "decrease number input",
  incrementButtonDescription: "increase number input",
  disabled: false,
  helperText: "Optional helper text",
  hideLabel: false,
  hideSteppers: false,
  invalid: false,
  invalidText: "Number is not valid. Must be between -100 and 100",
  label: "NumberInput label",
  readOnly: false,
  value: 50,
  warn: false,
  warnText: "Warning text",
  min: -100,
  max: 100,
  step: 1,
  size: INPUT_SIZE.MEDIUM,
  type: "number",
  locale: "en-US",
  inputMode: "decimal",
  stepStartValue: 0,
  disableWheel: false
};
const renderNumberInput = (args2, { children = "", id, validate } = {}) => {
  const {
    allowEmpty,
    decrementButtonDescription,
    incrementButtonDescription,
    disabled,
    helperText,
    hideLabel,
    hideSteppers,
    invalid,
    invalidText,
    label,
    readOnly,
    warn,
    warnText,
    value,
    min,
    max,
    size,
    step,
    type,
    locale,
    inputMode,
    stepStartValue,
    disableWheel,
    onInput
  } = args2 ?? {};
  return html`
    <cds-number-input
      id="${ifDefined(id)}"
      ?allow-empty="${allowEmpty}"
      decrement-button-assistive-text="${ifDefined(decrementButtonDescription)}"
      increment-button-assistive-text="${ifDefined(incrementButtonDescription)}"
      helper-text="${ifDefined(helperText)}"
      ?hide-steppers="${hideSteppers}"
      ?hide-label="${hideLabel}"
      ?invalid="${invalid}"
      invalid-text="${ifDefined(invalidText)}"
      label="${ifDefined(label)}"
      ?readonly="${readOnly}"
      value="${ifDefined(value)}"
      ?warn="${warn}"
      warn-text="${ifDefined(warnText)}"
      ?disabled="${disabled}"
      min="${ifDefined(min)}"
      max="${ifDefined(max)}"
      size="${ifDefined(size)}"
      step="${ifDefined(step)}"
      type="${ifDefined(type)}"
      locale="${ifDefined(locale)}"
      input-mode="${ifDefined(inputMode)}"
      step-start-value="${ifDefined(stepStartValue)}"
      ?disable-wheel="${disableWheel}"
      .validate="${validate}"
      @cds-number-input="${onInput}">
      ${children}
    </cds-number-input>
  `;
};
const initialArguments = {
    ...args,
    allowEmpty: true,
    helperText: "Optional helper text. Uses en-US formatting.",
    max: reusableProps.max,
    min: 0,
    type: "text",
    value: ""
  };
const exampleTemplate = (args2) => {
    return html`
      <cds-form-item>
        ${renderNumberInput(args2, { id: "controlled-number-input" })}
      </cds-form-item>
      <button
        @click="${(event) => {
      const input = event.currentTarget.previousElementSibling?.querySelector("cds-number-input");
      if (input) {
        input.value = "50";
      }
    }}">
        set to 50
      </button>
    `;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
