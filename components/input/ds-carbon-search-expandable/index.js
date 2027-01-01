import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/search/index.js";
import "@carbon/web-components/es/components/search/search-skeleton.js";
import "@carbon/web-components/es/components/layer/index.js";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { SEARCH_SIZE } from "@carbon/web-components/es/components/search/defs.js";
const args = {
  autoComplete: "off",
  autofocus: false,
  closeButtonLabelText: "Clear search input",
  defaultWidth: 800,
  disabled: false,
  labelText: "Search",
  placeholder: "Placeholder text",
  role: "searchbox",
  size: SEARCH_SIZE.MEDIUM,
  type: "text",
  value: ""
};
const initialArguments = { ...args, expanded: false };
const exampleTemplate = (args2) => {
    const {
      autoComplete,
      autofocus,
      closeButtonLabelText,
      colorScheme,
      disabled,
      labelText,
      placeholder,
      defaultWidth,
      expanded,
      size,
      role,
      type,
      value,
      onInput
    } = args2 ?? {};
    return html`
      <div style="width: ${defaultWidth}px;">
        <cds-search
          autocomplete="${autoComplete}"
          ?autofocus="${autofocus}"
          close-button-label-text="${ifDefined(closeButtonLabelText)}"
          color-scheme="${ifDefined(colorScheme)}"
          ?disabled="${disabled}"
          label-text="${ifDefined(labelText)}"
          placeholder="${ifDefined(placeholder)}"
          size="${ifDefined(size)}"
          type="${ifDefined(type)}"
          role=${role}
          value="${ifDefined(value)}"
          @cds-search-input="${onInput}"
          expandable
          ?expanded=${expanded}></cds-search>
      </div>
    `;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
