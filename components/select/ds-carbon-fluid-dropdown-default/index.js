import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/fluid-dropdown/index.js";
import "@carbon/web-components/es/components/dropdown/dropdown-item.js";
import "@carbon/web-components/es/components/ai-label/index.js";
import "@carbon/web-components/es/components/icon-button/index.js";
import "@carbon/web-components/es/components/toggle-tip/toggletip.js";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
const items = [
  {
    value: "option-0",
    text: "Lorem, ipsum dolor sit amet consectetur adipisicing elit."
  },
  {
    value: "option-1",
    text: "Option 1"
  },
  {
    value: "option-2",
    text: "Option 2"
  },
  {
    value: "option-3",
    text: "Option 3 - a disabled item",
    disabled: true
  },
  {
    value: "option-4",
    text: "Option 4"
  }
];
const args = {
  ariaLabel: "",
  "auto-align": false,
  direction: "bottom",
  disabled: false,
  isCondensed: false,
  invalid: false,
  invalidText: "Error message that is really long can wrap to more lines but should not be excessively long",
  label: "Choose an option",
  open: false,
  readOnly: false,
  titleText: "Label",
  value: "",
  warn: false,
  warnText: "Warning message that is really long can wrap to more lines but should not be excessively long."
};
const initialArguments = args;
const exampleTemplate = ({
    ariaLabel,
    "auto-align": autoAlign,
    direction,
    disabled,
    isCondensed,
    invalid,
    invalidText,
    label,
    open,
    readOnly,
    titleText,
    value,
    warn,
    warnText
  }) => html`
    <cds-fluid-dropdown
      aria-label="${ifDefined(ariaLabel || void 0)}"
      ?auto-align="${autoAlign}"
      direction="${ifDefined(direction)}"
      ?disabled="${disabled}"
      ?is-condensed="${isCondensed}"
      ?invalid="${invalid}"
      invalid-text="${ifDefined(invalidText)}"
      label="${ifDefined(label)}"
      ?open="${open}"
      ?read-only="${readOnly}"
      title-text="${ifDefined(titleText)}"
      value="${ifDefined(value || void 0)}"
      ?warn="${warn}"
      warn-text="${ifDefined(warnText)}">
      ${items.map(
    (elem) => html`
          <cds-dropdown-item ?disabled=${elem.disabled} value="${elem.value}"
            >${elem.text}</cds-dropdown-item
          >
        `
  )}
    </cds-fluid-dropdown>
  `;

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
