import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2025, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/password-input/index.js";
import "@carbon/web-components/es/components/form/form-item.js";
import "@carbon/web-components/es/components/icon-button/index.js";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";

const initialArguments = {};
const exampleTemplate = ({
    defaultWidth,
    disabled,
    helperText,
    hideLabel,
    hidePasswordLabel,
    inline,
    invalid,
    invalidText,
    labelText,
    onInput,
    placeholder,
    readOnly,
    showPasswordLabel,
    size,
    tooltipAlignment,
    tooltipPosition,
    type,
    value,
    warn,
    warnText
  }) => html`
    <div style="width: ${defaultWidth}px;">
      <cds-password-input
        ?disabled="${disabled}"
        helper-text="${ifDefined(helperText)}"
        ?hide-label="${hideLabel}"
        hide-password-label="${ifDefined(hidePasswordLabel)}"
        ?inline="${inline}"
        ?invalid="${invalid}"
        invalid-text="${ifDefined(invalidText)}"
        label="${ifDefined(labelText)}"
        placeholder="${ifDefined(placeholder)}"
        .readOnly="${readOnly}"
        show-password-label="${ifDefined(showPasswordLabel)}"
        size="${ifDefined(size)}"
        tooltip-alignment="${ifDefined(tooltipAlignment)}"
        tooltip-position="${ifDefined(tooltipPosition)}"
        type="${ifDefined(type)}"
        .value="${ifDefined(value)}"
        ?warn="${ifDefined(warn)}"
        warn-text="${ifDefined(warnText)}"
        @input="${onInput}">
      </cds-password-input>
    </div>
  `;

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
