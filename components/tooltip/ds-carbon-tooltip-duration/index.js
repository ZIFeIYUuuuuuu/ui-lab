import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2019, 2025
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/tooltip/index.js";
import "@carbon/web-components/es/components/button/index.js";
import { html } from "lit";
import { POPOVER_ALIGNMENT } from "@carbon/web-components/es/components/popover/defs.js";
const defaultArgs = {
  align: POPOVER_ALIGNMENT.TOP,
  closeOnActivation: false,
  defaultOpen: false,
  dropShadow: false,
  enterDelayMs: 100,
  label: "Options",
  leaveDelayMs: 300
};
const initialArguments = {
    ...defaultArgs,
    enterDelayMs: 0,
    leaveDelayMs: 300,
    label: "Label one"
  };
const exampleTemplate = ({
    align,
    closeOnActivation,
    defaultOpen,
    dropShadow,
    label,
    enterDelayMs,
    leaveDelayMs
  }) => html`
    <cds-tooltip
      ?defaultOpen=${defaultOpen}
      align=${align}
      .dropShadow=${dropShadow}
      enter-delay-ms=${enterDelayMs}
      leave-delay-ms=${leaveDelayMs}
      ?closeOnActivation=${closeOnActivation}>
      <cds-button role="button" aria-labelledby="content">
        This button has a tooltip
      </cds-button>
      <cds-tooltip-content id="content">${label}</cds-tooltip-content>
    </cds-tooltip>
  `;

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
