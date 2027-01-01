import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/slider/index.js";
import "@carbon/web-components/es/components/form/form-item.js";
import "@carbon/web-components/es/components/layer/index.js";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
const sharedArgs = {
  ariaLabelInput: "Slider value",
  disabled: false,
  hideLabel: false,
  hideTextInput: false,
  inputType: "number",
  invalid: false,
  invalidText: "Enter a value within the allowed range",
  labelText: "Storage allocation",
  max: 100,
  maxLabel: " GB",
  min: 0,
  minLabel: " GB",
  name: "storage-allocation",
  readOnly: false,
  step: 1,
  stepMultiplier: 10,
  value: 50,
  warn: false,
  warnText: "Storage allocation is approaching the recommended limit"
};
const defaultFormatLabel = (value, label) => `${value}${label ?? ""}`;
const renderSlider = (args, { formatLabel = defaultFormatLabel } = {}) => {
  const {
    ariaLabelInput,
    disabled,
    hideLabel,
    hideTextInput,
    inputType,
    invalid,
    invalidText,
    labelText,
    max,
    maxLabel,
    min,
    minLabel,
    name,
    onChange,
    readOnly,
    step,
    stepMultiplier,
    unstable_ariaLabelInputUpper,
    unstable_nameUpper,
    unstable_valueUpper,
    value,
    warn,
    warnText
  } = args;
  const hasTwoHandles = typeof unstable_valueUpper !== "undefined";
  return html`
    <cds-form-item>
      <cds-slider
        ?disabled="${disabled}"
        ?hide-label="${hideLabel}"
        ?hide-text-input="${hideTextInput}"
        ?invalid="${invalid}"
        invalid-text="${ifDefined(invalidText)}"
        label-text="${ifDefined(labelText)}"
        max="${ifDefined(max)}"
        max-label="${ifDefined(maxLabel)}"
        min="${ifDefined(min)}"
        min-label="${ifDefined(minLabel)}"
        ?readonly="${readOnly}"
        step="${ifDefined(step)}"
        step-multiplier="${ifDefined(stepMultiplier)}"
        value="${ifDefined(value)}"
        value-upper="${ifDefined(unstable_valueUpper)}"
        ?warn="${warn}"
        warn-text="${ifDefined(warnText)}"
        .formatLabel=${formatLabel}
        @cds-slider-changed=${onChange}>
        <cds-slider-input
          aria-label="${ifDefined(ariaLabelInput)}"
          name="${ifDefined(name)}"
          type="${ifDefined(inputType)}"
          slot="${ifDefined(hasTwoHandles ? "lower-input" : void 0)}">
        </cds-slider-input>
        ${hasTwoHandles ? html`
              <cds-slider-input
                aria-label="${ifDefined(unstable_ariaLabelInputUpper)}"
                name="${ifDefined(unstable_nameUpper)}"
                type="${ifDefined(inputType)}">
              </cds-slider-input>
            ` : void 0}
      </cds-slider>
    </cds-form-item>
  `;
};
const randomValue = ({ max, min, step }) => {
  const range = max - min;
  if (range <= 0 || step <= 0) {
    return min;
  }
  return Math.min(max, min + Math.round(Math.random() * range / step) * step);
};
const renderControlledSlider = (args) => {
  let value = args.value;
  const updateValue = (container, nextValue) => {
    value = nextValue;
    const slider = container?.querySelector("cds-slider");
    slider?.setAttribute("value", `${value}`);
    const output = container?.querySelector(".slider-current-value");
    if (output) {
      output.textContent = `Current value: ${value}`;
    }
  };
  const handleClick = (event) => {
    updateValue(
      event.currentTarget.closest(".controlled-slider"),
      randomValue(args)
    );
  };
  const handleChange = (event) => {
    updateValue(
      event.currentTarget.closest(".controlled-slider"),
      event.detail.value
    );
    args.onChange?.(event);
  };
  return html`
    <div class="controlled-slider">
      <button type="button" @click=${handleClick}>Randomize value</button>
      ${renderSlider({
    ...args,
    onChange: handleChange,
    value
  })}
      <p class="slider-current-value">Current value: ${value}</p>
    </div>
  `;
};
const initialArguments = {
    ...sharedArgs,
    value: 87
  };
const exampleTemplate = (args) => renderControlledSlider(args);

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
