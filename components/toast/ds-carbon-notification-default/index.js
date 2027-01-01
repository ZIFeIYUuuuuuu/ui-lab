import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2025
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/notification/index.js";
import "@carbon/web-components/es/components/notification/callout-notification.js";
import "@carbon/web-components/es/components/notification/actionable-notification-button.js";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";

const initialArguments = {};
const exampleTemplate = (args2) => {
    const {
      actionButtonLabel,
      kind,
      title,
      subtitle,
      lowContrast,
      statusIconDescription,
      titleId
    } = args2 ?? {};
    return html`
      <cds-callout-notification
        kind="${ifDefined(kind)}"
        title="${ifDefined(title)}"
        subtitle="${ifDefined(subtitle)}"
        ?low-contrast="${lowContrast}"
        status-icon-description="${ifDefined(statusIconDescription)}"
        title-id="${ifDefined(titleId)}">
        ${actionButtonLabel ? html`<cds-actionable-notification-button slot="action" kind="ghost"
              >${actionButtonLabel}</cds-actionable-notification-button
            >` : ""}
      </cds-callout-notification>
    `;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
