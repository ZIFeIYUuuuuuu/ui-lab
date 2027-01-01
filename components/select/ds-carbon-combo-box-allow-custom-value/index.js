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
    allowCustomValue: true,
    helperText: "Enter a fruit or choose one from the list.",
    label: "Select or enter a fruit",
    titleText: "Favorite fruit"
  };
const exampleTemplate = (args) => {
    const {
      allowCustomValue,
      autoalign,
      disabled,
      helperText,
      invalid,
      titleText,
      hideLabel,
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
        direction=${ifDefined(direction)}
        ?disabled=${disabled}
        ?autoalign=${autoalign}
        helper-text=${ifDefined(helperText)}
        ?hide-label=${hideLabel}
        ?invalid=${invalid}
        invalid-text=${ifDefined(invalidText)}
        ?read-only=${readOnly}
        ?allow-custom-value=${allowCustomValue}
        title-text=${ifDefined(titleText)}
        size=${ifDefined(size)}
        type=${ifDefined(type)}
        value=${ifDefined(value)}
        label=${ifDefined(label)}
        ?warn=${warn}
        warn-text=${ifDefined(warnText)}
        ?typeahead=${typeahead}
        should-filter-item>
        <cds-combo-box-item value="Apple">Apple</cds-combo-box-item>
        <cds-combo-box-item value="Orange">Orange</cds-combo-box-item>
        <cds-combo-box-item value="Banana">Banana</cds-combo-box-item>
        <cds-combo-box-item value="Pineapple">Pineapple</cds-combo-box-item>
        <cds-combo-box-item value="Raspberry">Raspberry</cds-combo-box-item>
        <cds-combo-box-item value="Lime">Lime</cds-combo-box-item>
      </cds-combo-box>
    `;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
