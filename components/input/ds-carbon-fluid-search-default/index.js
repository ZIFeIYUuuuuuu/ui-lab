import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp.2025
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/fluid-search/index.js";
import "@carbon/web-components/es/components/fluid-search/fluid-search.js";
import "@carbon/web-components/es/components/fluid-search/fluid-search-skeleton.js";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
const args = {
  autoComplete: "off",
  defaultWidth: 400,
  closeButtonLabelText: "Clear search input",
  disabled: false,
  labelText: "Search",
  placeholder: "Prompt text",
  role: "searchbox",
  type: "search",
  value: ""
};
const initialArguments = args;
const exampleTemplate = ({
    defaultWidth,
    autoComplete,
    closeButtonLabelText,
    disabled,
    labelText,
    placeholder,
    role,
    type,
    value,
    onInput
  }) => html`
    <div style="width:${defaultWidth}px;">
      <cds-fluid-search
        autocomplete="${ifDefined(autoComplete)}"
        close-button-label-text="${ifDefined(closeButtonLabelText)}"
        ?disabled="${disabled}"
        label-text="${ifDefined(labelText)}"
        placeholder="${ifDefined(placeholder)}"
        type="${ifDefined(type)}"
        role="${ifDefined(role)}"
        value="${ifDefined(value)}"
        @cds-search-input="${onInput}">
      </cds-fluid-search>
    </div>
  `;

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
