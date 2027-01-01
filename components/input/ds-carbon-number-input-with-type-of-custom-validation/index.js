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
    invalidText: `Number is not valid. Must be between ${reusableProps.min} and ${reusableProps.max}`,
    max: reusableProps.max,
    min: reusableProps.min,
    type: "text",
    value: ""
  };
const exampleTemplate = (args2) => {
    const validateNumberSeparators = (input, locale) => {
      if (input === "") {
        return true;
      }
      const getSeparators = (locale2) => {
        const numberWithGroupAndDecimal = 123456789e-2;
        const formatted = new Intl.NumberFormat(locale2).format(
          numberWithGroupAndDecimal
        );
        const digitPattern = "[\\u0030-\\u0039\\u0660-\\u0669\\u0966-\\u096F\\u09E6-\\u09EF\\uFF10-\\uFF19\u4E00\u4E8C\u4E09\u56DB\u4E94\u516D\u4E03\u516B\u4E5D\u3007\u96F6]";
        const nonDigitPattern = "[^\\u0030-\\u0039\\u0660-\\u0669\\u0966-\\u096F\\u09E6-\\u09EF\\uFF10-\\uFF19\u4E00\u4E8C\u4E09\u56DB\u4E94\u516D\u4E03\u516B\u4E5D\u3007\u96F6]+";
        const regex = new RegExp(
          `(${nonDigitPattern})${digitPattern}{3}(${nonDigitPattern})${digitPattern}{2}$`
        );
        const match = formatted.match(regex);
        if (match) {
          return { groupSeparator: match[1], decimalSeparator: match[2] };
        }
        return { groupSeparator: null, decimalSeparator: null };
      };
      const normalizeInput = (value) => value.replace(/[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, "").replace(/[\u2212\u2012\u2013\u2014\uFE63\uFF0D]/g, "-");
      input = normalizeInput(input);
      const { groupSeparator, decimalSeparator } = getSeparators(locale);
      if (!decimalSeparator) {
        return !isNaN(Number(input));
      }
      const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const digit = "[\\u0030-\\u0039\\u0660-\\u0669\\u0966-\\u096F\\u09E6-\\u09EF\\uFF10-\\uFF19\u4E00\u4E8C\u4E09\u56DB\u4E94\u516D\u4E03\u516B\u4E5D\u3007\u96F6]";
      let group = "";
      if (groupSeparator) {
        if (groupSeparator?.trim() === "") {
          group = "[\\u00A0\\u202F\\s]";
        } else if (groupSeparator === "," || groupSeparator === "\u066C") {
          group = "[,\u066C]";
        } else {
          group = esc(groupSeparator);
        }
      }
      let decimal = esc(decimalSeparator);
      if (decimalSeparator === "." || decimalSeparator === "\u066B") {
        decimal = "[.\u066B]";
      }
      const sign = "[\\-\\u2212]?";
      const scientific = `([eE][+-]?${digit}+)?`;
      const usesGrouping = group && (groupSeparator?.trim() === "" ? /[\u00A0\u202F\s]/.test(input) : groupSeparator === "," || groupSeparator === "\u066C" ? /[,٬]/.test(input) : groupSeparator ? input.includes(groupSeparator) : false);
      const scientificMatch = input?.match(/^([^eE]+)([eE][+-]?.*)?$/);
      const baseNumber = scientificMatch ? scientificMatch[1] : input;
      let integerPart;
      if (decimalSeparator === "." || decimalSeparator === "\u066B") {
        integerPart = baseNumber?.split(/[.,]/)[0];
      } else {
        integerPart = baseNumber?.split(decimalSeparator)[0];
      }
      const integerRegex = usesGrouping ? new RegExp(
        `^${sign}(${digit}{1,3}|${digit}{1,3}(${group}${digit}{3})+)$`
      ) : new RegExp(`^${sign}${digit}+$`);
      if (!integerRegex.test(integerPart)) {
        return false;
      }
      const fullRegex = new RegExp(
        `^${sign}${digit}+` + (usesGrouping ? `(${group}${digit}{3})*` : "") + `(${decimal}${digit}+)?${scientific}$`
      );
      return fullRegex.test(input);
    };
    return html`
      <cds-form-item>
        ${renderNumberInput(args2, {
      id: "custom-validation-number-input",
      validate: validateNumberSeparators
    })}
      </cds-form-item>
      <button
        @click="${(event) => {
      const input = event.currentTarget.previousElementSibling?.querySelector("cds-number-input");
      if (input) {
        input.value = "1000";
      }
    }}">
        set to 1000
      </button>
    `;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
