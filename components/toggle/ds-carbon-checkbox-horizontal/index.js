import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/checkbox/index.js";
import "@carbon/web-components/es/components/ai-label/index.js";
import { html } from "lit";
const checkboxLabel = "Checkbox label";
const groupArgs = {
  disabled: false,
  helperText: "Helper text goes here",
  invalid: false,
  invalidText: "Invalid message goes here",
  legendText: "Group label",
  readonly: false,
  warn: false,
  warnText: "Warn message goes here",
  orientation: "vertical"
};
const initialArguments = {
    ...groupArgs,
    orientation: "horizontal"
  };
const exampleTemplate = ({
    disabled,
    readonly,
    onChange,
    helperText,
    invalid,
    invalidText,
    legendText,
    orientation,
    warn,
    warnText
  }) => html`
    <cds-checkbox-group
      helper-text="${helperText}"
      ?disabled="${disabled}"
      ?invalid="${invalid}"
      invalid-text="${invalidText}"
      legend-text="${legendText}"
      orientation="${orientation}"
      ?readonly="${readonly}"
      ?warn="${warn}"
      warn-text="${warnText}">
      <cds-checkbox @cds-checkbox-changed="${onChange}"
        >${checkboxLabel}</cds-checkbox
      >
      <cds-checkbox @cds-checkbox-changed="${onChange}"
        >${checkboxLabel}</cds-checkbox
      >
    </cds-checkbox-group>
  `;

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
