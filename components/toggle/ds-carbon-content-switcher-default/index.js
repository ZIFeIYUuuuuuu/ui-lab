import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/content-switcher/index.js";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
const forwardEventDetail = (handler) => (event) => {
  handler?.(event.detail);
};
const sharedArgs = {
  size: null,
  selectionMode: "automatic",
  selectedIndex: 0,
  lowContrast: false,
  disabled: false
};
const initialArguments = { ...sharedArgs };
const exampleTemplate = ({
    onBeforeSelect,
    onChange,
    size,
    selectionMode,
    selectedIndex,
    lowContrast,
    disabled
  }) => {
    return html`
      <cds-content-switcher
        selection-mode="${selectionMode}"
        .selectedIndex=${selectedIndex}
        size=${ifDefined(size ?? void 0)}
        ?low-contrast="${lowContrast}"
        @cds-content-switcher-beingselected="${forwardEventDetail(
      onBeforeSelect
    )}"
        @cds-content-switcher-selected="${forwardEventDetail(onChange)}">
        <cds-content-switcher-item
          value="all"
          name="one"
          ?disabled="${disabled}">
          First section
        </cds-content-switcher-item>
        <cds-content-switcher-item
          value="cloudFoundry"
          name="two"
          ?disabled="${disabled}">
          Second section
        </cds-content-switcher-item>
        <cds-content-switcher-item
          value="staging"
          name="three"
          ?disabled="${disabled}">
          Third section
        </cds-content-switcher-item>
      </cds-content-switcher>
    `;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
