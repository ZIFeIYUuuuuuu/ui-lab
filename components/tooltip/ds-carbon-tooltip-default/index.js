import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/tooltip/index.js";
import { html } from "lit";
import { keyed } from "lit/directives/keyed.js";
import { POPOVER_ALIGNMENT } from "@carbon/web-components/es/components/popover/defs.js";
const defaultArgs = {
  align: POPOVER_ALIGNMENT.BOTTOM_START,
  defaultOpen: false,
  definition: "Uniform Resource Locator; the address of a resource (such as a document or website) on the Internet.",
  openOnHover: true
};
const initialArguments = defaultArgs;
const exampleTemplate = ({ align, autoAlign, defaultOpen, definition, openOnHover }) => html`
    <p>
      Custom domains direct requests for your apps in this Cloud Foundry
      organization to a
      <span style="display: inline-block;">
        ${keyed(
    defaultOpen,
    html`
            <cds-definition-tooltip
              align=${align}
              ?autoalign=${autoAlign}
              ?open-on-hover=${openOnHover}
              ?default-open=${defaultOpen}>
              <span slot="definition">${definition}</span>
              URL
            </cds-definition-tooltip>
          `
  )}
      </span>
      that you own. A custom domain can be a shared domain, a shared subdomain,
      or a shared domain and host.
    </p>
  `;

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
