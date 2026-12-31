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
      .open=${true}
      ?prevent-close-on-click-outside=${preventCloseOnClickOutside}
      role=${role}>
      <cds-dialog-header>
        <cds-dialog-subtitle>Configure dialog settings</cds-dialog-subtitle>
        <cds-dialog-title id="title">Modal Dialog Example</cds-dialog-title>
        <cds-dialog-controls>
          <cds-dialog-close-button></cds-dialog-close-button>
        </cds-dialog-controls>
      </cds-dialog-header>
      <cds-dialog-body>
        <p>
          Elit hic at labore culpa itaque fugiat. Consequuntur iure autem autem
          officiis dolores facilis nulla earum! Neque quia nemo sequi assumenda
          ratione officia Voluptate beatae eligendi placeat nemo laborum,
          ratione.
        </p>
        <p>
          Elit hic at labore culpa itaque fugiat. Consequuntur iure autem autem
          officiis dolores facilis nulla earum! Neque quia nemo sequi assumenda
          ratione officia Voluptate beatae eligendi placeat nemo laborum,
          ratione.
        </p>
        <cds-text-input label="Name" placeholder="Enter your name">
        </cds-text-input>
        <cds-select label-text="Region" placeholder="US South">
          <cds-select-item value="us-south">US South</cds-select-item>
          <cds-select-item value="us-east">US East</cds-select-item>
        </cds-select>
        <p>
          Elit hic at labore culpa itaque fugiat. Consequuntur iure autem autem
          officiis dolores facilis nulla earum! Neque quia nemo sequi assumenda
          ratione officia Voluptate beatae eligendi placeat nemo laborum,
          ratione.
        </p>
        <p>
          Elit hic at labore culpa itaque fugiat. Consequuntur iure autem autem
          officiis dolores facilis nulla earum! Neque quia nemo sequi assumenda
          ratione officia Voluptate beatae eligendi placeat nemo laborum,
          ratione.
        </p>
        <p>
          Elit hic at labore culpa itaque fugiat. Consequuntur iure autem autem
          officiis dolores facilis nulla earum! Neque quia nemo sequi assumenda
          ratione officia Voluptate beatae eligendi placeat nemo laborum,
          ratione.
        </p>
        <p>
          Elit hic at labore culpa itaque fugiat. Consequuntur iure autem autem
          officiis dolores facilis nulla earum! Neque quia nemo sequi assumenda
          ratione officia Voluptate beatae eligendi placeat nemo laborum,
          ratione.
        </p>
        <p>
          Elit hic at labore culpa itaque fugiat. Consequuntur iure autem autem
          officiis dolores facilis nulla earum! Neque quia nemo sequi assumenda
          ratione officia Voluptate beatae eligendi placeat nemo laborum,
          ratione.
        </p>
        <p>
          Elit hic at labore culpa itaque fugiat. Consequuntur iure autem autem
          officiis dolores facilis nulla earum! Neque quia nemo sequi assumenda
          ratione officia Voluptate beatae eligendi placeat nemo laborum,
          ratione.
        </p>
      </cds-dialog-body>
      <cds-dialog-footer>
        <cds-dialog-footer-button kind="secondary" data-dialog-close
          >Cancel</cds-dialog-footer-button
        >
        <cds-dialog-footer-button kind="primary" data-dialog-close
          >Save</cds-dialog-footer-button
        >
      </cds-dialog-footer>
    </cds-dialog>
    <cds-button @click="${toggleButton}">Toggle open</cds-button>
  `;

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
