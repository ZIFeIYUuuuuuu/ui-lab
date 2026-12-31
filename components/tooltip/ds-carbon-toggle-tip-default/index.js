import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/toggle-tip/index.js";
import "@carbon/web-components/es/components/toggle-tip/toggletip.js";
import "@carbon/web-components/es/components/button/index.js";
import "@carbon/web-components/es/components/link/index.js";
import { html } from "lit";
import { keyed } from "lit/directives/keyed.js";
const args = {
  alignment: "bottom",
  alignmentAxisOffset: 0,
  bodyText: "Lorem ipsum dolor sit amet, di os consectetur adipiscing elit, sed do eiusmod tempor incididunt ut fsil labore et dolore magna aliqua.",
  buttonLabel: "Show information",
  buttonText: "Button",
  defaultOpen: false,
  labelText: "Toggletip label",
  linkText: "Link action"
};
const initialArguments = args;
const exampleTemplate = ({
    alignment,
    alignmentAxisOffset,
    autoalign,
    bodyText,
    buttonLabel,
    buttonText,
    defaultOpen,
    labelText,
    linkText
  }) => html`
    <div style="display: flex; align-items: center">
      ${keyed(
    defaultOpen,
    html`
          <cds-toggletip
            alignment=${alignment}
            .alignmentAxisOffset=${alignmentAxisOffset}
            ?autoalign=${autoalign}
            button-label=${buttonLabel}
            ?default-open=${defaultOpen}>
            ${labelText}

            <p slot="body-text">${bodyText}</p>
            <cds-link href="#" slot="actions">${linkText}</cds-link>
            <cds-button size="sm" slot="actions">${buttonText}</cds-button>
          </cds-toggletip>
        `
  )}
    </div>
  `;

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
