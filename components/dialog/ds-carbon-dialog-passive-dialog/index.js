import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/dialog/index.js";
import "@carbon/web-components/es/components/text-input/index.js";
import "@carbon/web-components/es/components/button/index.js";
import "@carbon/web-components/es/components/select/index.js";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
const toggleButton = (event) => {
  event.currentTarget.parentElement?.querySelector("cds-dialog")?.toggleAttribute("open");
};
const defaultArgs = {
  ariaLabel: "",
  ariaLabelledBy: "",
  ariaDescribedBy: "",
  preventCloseOnClickOutside: false,
  role: "dialog"
};
const initialArguments = defaultArgs;
const exampleTemplate = ({
    ariaLabel,
    ariaLabelledBy,
    ariaDescribedBy,
    preventCloseOnClickOutside,
    role
  }) => html`
    <cds-dialog
      aria-label=${ifDefined(ariaLabel || void 0)}
      aria-labelledby=${ifDefined(ariaLabelledBy || void 0)}
      aria-describedby=${ifDefined(ariaDescribedBy || void 0)}
      .modal=${true}
      ?prevent-close-on-click-outside=${preventCloseOnClickOutside}
      role=${role}>
      <cds-dialog-header>
        <cds-dialog-title>Information Message</cds-dialog-title>
        <cds-dialog-controls>
          <cds-dialog-close-button></cds-dialog-close-button>
        </cds-dialog-controls>
      </cds-dialog-header>
      <cds-dialog-body>
        <p>You have been successfully signed out</p>
      </cds-dialog-body>
    </cds-dialog>
    <cds-button @click="${toggleButton}">Toggle open</cds-button>
  `;

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
