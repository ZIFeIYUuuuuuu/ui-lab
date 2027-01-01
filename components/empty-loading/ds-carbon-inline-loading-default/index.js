import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/inline-loading/index.js";
import "@carbon/web-components/es/components/button/index.js";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { INLINE_LOADING_STATE } from "@carbon/web-components/es/components/inline-loading/inline-loading.js";
const defaultArgs = {
  description: "Loading data...",
  status: INLINE_LOADING_STATE.ACTIVE
};
const initialArguments = defaultArgs;
const exampleTemplate = ({ description, status, iconDescription }) => {
    return html`
      <cds-inline-loading
        status="${status}"
        success-delay=${2e3}
        icon-description=${ifDefined(iconDescription)}
        }>
        ${description}
      </cds-inline-loading>
    `;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
