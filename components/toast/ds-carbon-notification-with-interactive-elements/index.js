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
import { prefix } from "@carbon/web-components/es/globals/settings.js";
import { NOTIFICATION_KIND } from "@carbon/web-components/es/components/notification/inline-notification.js";

const initialArguments = {
    actionButtonLabel: "",
    kind: NOTIFICATION_KIND.INFO,
    lowContrast: true,
    statusIconDescription: "notification",
    title: "Notification title",
    titleId: "callout-title-interactive"
  };
const exampleTemplate = ({ kind, lowContrast, statusIconDescription, title, titleId }) => {
    return html`
      <cds-callout-notification
        kind="${ifDefined(kind)}"
        title="${ifDefined(title)}"
        title-id="${ifDefined(titleId)}"
        status-icon-description="${ifDefined(statusIconDescription)}"
        ?low-contrast="${lowContrast}">
        <div class="${prefix}--actionable-notification__subtitle">
          Additional text can describe the notification, or a link to
          <a href="#" aria-describedby="${ifDefined(titleId)}">learn more</a>
        </div>
      </cds-callout-notification>
    `;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
