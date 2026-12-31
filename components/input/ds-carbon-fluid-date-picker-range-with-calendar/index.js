import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/fluid-date-picker/index.js";
import "@carbon/web-components/es/components/ai-label/index.js";
import "@carbon/web-components/es/components/icon-button/index.js";
import { html } from "lit";
const defaultArgs = {
  disabled: false,
  readonly: false,
  invalid: false,
  invalidText: "Error message that is really long can wrap to more lines but should not be excessively long.",
  warn: false,
  warnText: "Warning message that is really long can wrap to more lines but should not be excessively long.",
  placeholder: "mm/dd/yyyy"
};
const initialArguments = defaultArgs;
const exampleTemplate = ({
    disabled,
    invalid,
    invalidText,
    placeholder,
    readonly,
    warn,
    warnText
  }) => html`
    <div style="width:288px;">
      <cds-fluid-date-picker ?disabled="${disabled}" ?readonly="${readonly}">
        <cds-fluid-date-picker-input
          kind="from"
          ?invalid="${invalid}"
          invalid-text="${invalidText}"
          ?warn="${warn}"
          warn-text="${warnText}"
          label-text="Start date"
          placeholder="${placeholder}">
        </cds-fluid-date-picker-input>
        <cds-fluid-date-picker-input
          kind="to"
          label-text="End date"
          ?invalid="${invalid}"
          invalid-text="${invalidText}"
          ?warn="${warn}"
          warn-text="${warnText}"
          placeholder="${placeholder}">
        </cds-fluid-date-picker-input>
      </cds-fluid-date-picker>
    </div>
  `;

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
