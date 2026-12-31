import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/accordion/index.js";
import "@carbon/web-components/es/components/layer/index.js";
import "@carbon/web-components/es/components/button/index.js";
import { html } from "lit";
import { ACCORDION_SIZE } from "@carbon/web-components/es/components/accordion/accordion.js";
const args = {
  alignment: "END",
  disabled: false,
  isFlush: false,
  size: ACCORDION_SIZE.MEDIUM
};
const initialArguments = args;
const exampleTemplate = ({
    alignment,
    isFlush,
    size,
    disabled,
    onBeforeToggle,
    onToggle
  }) => {
    return html`
      <cds-accordion
        alignment="${alignment}"
        size="${size}"
        ?isFlush="${isFlush}"
        ?disabled="${disabled}">
        <cds-accordion-item
          title="Choose your plan"
          @cds-accordion-item-beingtoggled="${onBeforeToggle}"
          @cds-accordion-item-toggled="${onToggle}">
          <p>
            Compare plan features and select the option that best matches your
            team's expected usage.
          </p>
        </cds-accordion-item>
        <cds-accordion-item
          title="Add team members"
          @cds-accordion-item-beingtoggled="${onBeforeToggle}"
          @cds-accordion-item-toggled="${onToggle}">
          <p>
            Invite collaborators by email and assign their workspace roles
            before launch.
          </p>
        </cds-accordion-item>
        <cds-accordion-item
          title="Set payment details"
          @cds-accordion-item-beingtoggled="${onBeforeToggle}"
          @cds-accordion-item-toggled="${onToggle}">
          <p>
            Add billing information and choose whether to receive invoices by
            email.
          </p>
        </cds-accordion-item>
        <cds-accordion-item
          title="Review and confirm"
          @cds-accordion-item-beingtoggled="${onBeforeToggle}"
          @cds-accordion-item-toggled="${onToggle}">
          <p>
            Check your setup summary, then confirm to create the workspace for
            your team.
          </p>
        </cds-accordion-item>
      </cds-accordion>
    `;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
