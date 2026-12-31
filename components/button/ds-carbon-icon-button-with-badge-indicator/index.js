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
import Notification16 from "@carbon/icons/es/notification/16.js";

const initialArguments = {
    badgeCount: 4,
    disabled: false,
    href: "https://www.example.com",
    label: "Notifications"
  };
const exampleTemplate = ({ badgeCount, disabled, href, label }) => {
    return html`
      <cds-icon-button
        kind="ghost"
        size="lg"
        href=${href}
        ?disabled=${disabled}>
        ${iconLoader(Notification16, { slot: "icon" })}
        <span slot="tooltip-content">${label}</span>
        ${badgeCount > 0 ? html` <cds-badge-indicator
              count=${badgeCount}></cds-badge-indicator>` : html`<cds-badge-indicator></cds-badge-indicator>`}
      </cds-icon-button>
    `;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
