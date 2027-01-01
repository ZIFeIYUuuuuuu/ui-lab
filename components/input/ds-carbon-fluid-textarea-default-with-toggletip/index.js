import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2016, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/fluid-textarea/index.js";
import "@carbon/web-components/es/components/toggle-tip/toggletip.js";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
const args = {
  cols: 0,
  counterMode: "",
  defaultWidth: 300,
  disabled: false,
  enableCounter: true,
  invalid: false,
  invalidText: "Error message that is really long can wrap to more lines but should not be excessively long.",
  label: "Text Area label",
  maxCount: 500,
  onInput: () => {
  },
  placeholder: "Placeholder text",
  readonly: false,
  rows: 4,
  value: "",
  warn: false,
  warnText: "This is a warning message."
};
const renderTextArea = ({
  cols,
  counterMode,
  disabled,
  enableCounter,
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
}, labelSlot = value) => html`
  <cds-fluid-textarea
    ?enable-counter="${enableCounter}"
    counter-mode="${ifDefined(counterMode)}"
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
    ${labelSlot}
  </cds-fluid-textarea>
`;
const initialArguments = args;
const exampleTemplate = ({ defaultWidth, ...textAreaArgs }) => html`
    <div style="width:${defaultWidth}px;">
      ${renderTextArea(
    textAreaArgs,
    html`
          <cds-toggletip
            slot="label-text"
            alignment="top-left"
            autoAlign="true">
            Toggletip label
            <p slot="body-text">Additional field information here.</p>
          </cds-toggletip>
        `
  )}
    </div>
  `;

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
