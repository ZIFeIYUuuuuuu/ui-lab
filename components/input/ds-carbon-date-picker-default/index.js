import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2019, 2025
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/date-picker/index.js";
import "@carbon/web-components/es/components/date-picker/date-picker.js";
import "@carbon/web-components/es/components/date-picker/date-picker-input-skeleton.js";
import "@carbon/web-components/es/components/layer/index.js";
import "@carbon/web-components/es/components/ai-label/index.js";
import { html } from "lit";
import { INPUT_SIZE } from "@carbon/web-components/es/components/date-picker/defs.js";
const defaultArgs = {
  dateFormat: "m/d/Y",
  disabled: false,
  allowInput: true,
  closeOnSelect: true,
  minDate: "",
  maxDate: "",
  readonly: false,
  short: false,
  helperText: "",
  invalid: false,
  invalidText: "Error message goes here",
  warnText: "Warning message goes here",
  warn: false,
  placeholder: "mm/dd/yyyy",
  size: INPUT_SIZE.MEDIUM
};
const initialArguments = { ...defaultArgs, kind: "single" };
const exampleTemplate = ({
    allowInput,
    closeOnSelect,
    dateFormat,
    disabled,
    invalid,
    invalidText,
    kind,
    maxDate,
    minDate,
    placeholder,
    readonly,
    size,
    warn,
    warnText
  }) => {
    return html`
      <cds-date-picker
        allow-input="${allowInput}"
        close-on-select="${closeOnSelect}"
        date-format="${dateFormat}"
        ?disabled="${disabled}"
        max-date="${maxDate}"
        min-date="${minDate}"
        ?readonly="${readonly}">
        <cds-date-picker-input
          kind="${kind === "range" ? "from" : kind}"
          label-text="Date Picker label"
          placeholder="${placeholder}"
          size="${size}"
          ?invalid="${invalid}"
          invalid-text="${invalidText}"
          ?warn="${warn}"
          warn-text="${warnText}">
        </cds-date-picker-input>
        ${kind === "range" ? html`
              <cds-date-picker-input
                kind="to"
                label-text="End date"
                placeholder="${placeholder}"
                size="${size}"
                ?invalid="${invalid}"
                invalid-text="${invalidText}"
                ?warn="${warn}"
                warn-text="${warnText}">
              </cds-date-picker-input>
            ` : null}
      </cds-date-picker>
    `;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
