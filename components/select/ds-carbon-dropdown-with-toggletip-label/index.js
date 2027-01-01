import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/dropdown/index.js";
import "@carbon/web-components/es/components/dropdown/dropdown-item.js";
import "@carbon/web-components/es/components/dropdown/dropdown-skeleton.js";
import "@carbon/web-components/es/components/ai-label/index.js";
import "@carbon/web-components/es/components/toggle-tip/index.js";
import "@carbon/web-components/es/components/link/index.js";
import "@carbon/web-components/es/components/button/index.js";
import "@carbon/web-components/es/components/icon-button/index.js";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { DROPDOWN_DIRECTION, DROPDOWN_SIZE, DROPDOWN_TYPE } from "@carbon/web-components/es/components/dropdown/dropdown.js";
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
    text: "Option 3",
    disabled: true
  },
  {
    value: "option-4",
    text: "Option 4"
  },
  {
    value: "option-5",
    text: "Option 5"
  },
  {
    value: "option-6",
    text: "Option 6"
  },
  {
    value: "option-7",
    text: "Option 7"
  },
  {
    value: "option-8",
    text: "Option 8"
  }
];
const defaultArgs = {
  ariaLabel: "",
  direction: DROPDOWN_DIRECTION.BOTTOM,
  disabled: false,
  hideLabel: false,
  helperText: "",
  invalid: false,
  invalidText: "Error message goes here",
  label: "Choose an option",
  open: false,
  readOnly: false,
  size: null,
  titleText: "Label",
  type: null,
  value: "",
  warn: false,
  warnText: "Warning message goes here"
};
const initialArguments = {
    ...defaultArgs,
    label: "placeholder",
    titleText: "Label"
  };
const exampleTemplate = ({
    ariaLabel,
    autoalign,
    open,
    direction,
    disabled,
    helperText,
    hideLabel,
    invalid,
    invalidText,
    titleText,
    readOnly,
    size,
    type,
    value,
    label,
    warn,
    warnText
  }) => html`
    <cds-dropdown
      aria-label=${ariaLabel}
      ?autoalign=${autoalign}
      ?open=${open}
      ?disabled="${disabled}"
      ?hide-label=${hideLabel}
      helper-text=${helperText}
      ?invalid=${invalid}
      ?read-only=${readOnly}
      invalid-text=${invalidText}
      direction="${direction}"
      title-text=${ifDefined(titleText)}
      size="${ifDefined(size)}"
      type="${ifDefined(type)}"
      value=${ifDefined(value)}
      label=${ifDefined(label)}
      ?warn=${warn}
      warn-text=${warnText}>
      <span slot="title-text" style="display: flex; align-items: center;">
        ${titleText}
        <cds-toggletip alignment="bottom">
          <p slot="body-text">
            Lorem ipsum dolor sit amet, di os consectetur adipiscing elit, sed
            do eiusmod tempor incididunt ut fsil labore et dolore magna aliqua.
          </p>
          <cds-link href="#" slot="actions">Link action</cds-link>
          <cds-button size="sm" slot="actions">Button</cds-button>
        </cds-toggletip>
      </span>
      ${items.map(
    (elem) => html`
          <cds-dropdown-item ?disabled=${elem.disabled} value="${elem.value}"
            >${elem.text}</cds-dropdown-item
          >
        `
  )}
    </cds-dropdown>
  `;

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
