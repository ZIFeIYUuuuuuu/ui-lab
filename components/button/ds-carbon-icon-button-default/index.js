import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2019, 2025
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/icon-button/index.js";
import "@carbon/web-components/es/components/button/index.js";
import "@carbon/web-components/es/components/badge-indicator/index.js";
import { html } from "lit";
import { iconLoader } from "@carbon/web-components/es/globals/internal/icon-loader.js";
import Edit16 from "@carbon/icons/es/edit/16.js";
import { ICON_BUTTON_TOOLTIP_ALIGNMENT } from "@carbon/web-components/es/components/icon-button/defs.js";
import { BUTTON_KIND } from "@carbon/web-components/es/components/button/defs.js";
import { ICON_BUTTON_SIZE } from "@carbon/web-components/es/components/icon-button/defs.js";
const args = {
  align: ICON_BUTTON_TOOLTIP_ALIGNMENT.BOTTOM,
  closeOnActivation: true,
  defaultOpen: true,
  disabled: false,
  enterDelayMs: 100,
  isSelected: false,
  kind: BUTTON_KIND.PRIMARY,
  label: "Custom label",
  leaveDelayMs: 100,
  size: ICON_BUTTON_SIZE.LARGE
};
const initialArguments = args;
const exampleTemplate = ({
    align,
    autoalign,
    closeOnActivation,
    defaultOpen,
    disabled,
    enterDelayMs,
    isSelected,
    kind,
    label,
    leaveDelayMs,
    size
  }) => {
    return html`
      <cds-icon-button
        align=${align}
        ?autoalign=${autoalign}
        .closeOnActivation=${closeOnActivation}
        ?defaultOpen=${defaultOpen}
        ?disabled=${disabled}
        enter-delay-ms=${enterDelayMs}
        ?isSelected=${isSelected}
        kind=${kind}
        leave-delay-ms=${leaveDelayMs}
        size=${size}>
        ${iconLoader(Edit16, { slot: "icon" })}
        <span slot="tooltip-content">${label}</span>
      </cds-icon-button>
    `;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
