import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/combo-box/index.js";
import "@carbon/web-components/es/components/ai-label/index.js";
import "@carbon/web-components/es/components/button/index.js";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { DROPDOWN_DIRECTION, DROPDOWN_SIZE } from "@carbon/web-components/es/components/combo-box/combo-box.js";
const items = [
  {
    value: "option-0",
    text: "North America (United States, Canada, and Mexico)"
  },
  {
    value: "option-1",
    text: "Europe"
  },
  {
    value: "option-2",
    text: "Asia Pacific"
  },
  {
    value: "option-3",
    text: "South America",
    disabled: true
  },
  {
    value: "option-4",
    text: "Middle East"
  },
  {
    value: "option-5",
    text: "Africa"
  }
];
const defaultArgs = {
  direction: DROPDOWN_DIRECTION.BOTTOM,
  allowCustomValue: false,
  disabled: false,
  helperText: "Choose the region where your resources will be hosted.",
  invalid: false,
  invalidText: "Select a deployment region.",
  label: "Select a region",
  readOnly: false,
  size: null,
  titleText: "Deployment region",
  typeahead: false,
  value: "",
  warn: false,
  warnText: "Confirm that this region meets your data residency requirements.",
  inputProps: void 0
};
const initialArguments = {
    ...defaultArgs,
    inputProps: {}
  };
const exampleTemplate = (args) => {
    const {
      autoalign,
      allowCustomValue,
      disabled,
      helperText,
      invalid,
      titleText,
      direction,
      readOnly,
      warn,
      warnText,
      size,
      label,
      type,
      invalidText,
      value,
      typeahead,
      inputProps
    } = args ?? {};
    return html`
      <cds-combo-box
        .inputProps=${inputProps}
        ?disabled=${disabled}
        ?autoalign=${autoalign}
        helper-text=${ifDefined(helperText)}
        ?invalid=${invalid}
        invalid-text=${ifDefined(invalidText)}
        direction=${ifDefined(direction)}
        ?read-only=${readOnly}
        ?allow-custom-value=${allowCustomValue}
        title-text=${ifDefined(titleText)}
        size=${ifDefined(size)}
        type=${ifDefined(type)}
        value=${ifDefined(value)}
        label=${ifDefined(label)}
        ?warn=${warn}
        warn-text=${ifDefined(warnText)}
        ?typeahead=${typeahead}>
        ${items.map(
      (elem) => html`
            <cds-combo-box-item ?disabled=${elem.disabled} value="${elem.value}"
              >${elem.text}</cds-combo-box-item
            >
          `
    )}
      </cds-combo-box>
    `;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
