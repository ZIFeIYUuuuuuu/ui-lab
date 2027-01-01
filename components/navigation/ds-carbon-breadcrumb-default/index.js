import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/breadcrumb/index.js";
import "@carbon/web-components/es/components/breadcrumb/breadcrumb.js";
import "@carbon/web-components/es/components/breadcrumb/breadcrumb-item.js";
import "@carbon/web-components/es/components/breadcrumb/breadcrumb-link.js";
import "@carbon/web-components/es/components/breadcrumb/breadcrumb-overflow-menu.js";
import "@carbon/web-components/es/components/overflow-menu/overflow-menu-body.js";
import "@carbon/web-components/es/components/overflow-menu/overflow-menu-item.js";
import "@carbon/web-components/es/components/overflow-menu/index.js";
import "@carbon/web-components/es/components/menu/index.js";
import "@carbon/web-components/es/components/breadcrumb/breadcrumb-skeleton.js";
import { html } from "lit";
import { BREADCRUMB_SIZE } from "@carbon/web-components/es/components/breadcrumb/defs.js";
const args = {
  ariaLabel: "custom-breadcrumb-label",
  noTrailingSlash: false,
  size: BREADCRUMB_SIZE.MEDIUM
};
const initialArguments = args;
const exampleTemplate = (args2) => {
    const { className, ariaLabel, noTrailingSlash, size } = args2 ?? {};
    return html`
      <cds-breadcrumb
        ?no-trailing-slash="${noTrailingSlash}"
        .class="${className}"
        .size="${size}"
        aria-label="${ariaLabel}">
        <cds-breadcrumb-item>
          <cds-breadcrumb-link href="#">Breadcrumb 1</cds-breadcrumb-link>
        </cds-breadcrumb-item>
        <cds-breadcrumb-item>
          <cds-breadcrumb-link href="#">Breadcrumb 2</cds-breadcrumb-link>
        </cds-breadcrumb-item>
        <cds-breadcrumb-item>
          <cds-breadcrumb-link href="#">Breadcrumb 3</cds-breadcrumb-link>
        </cds-breadcrumb-item>
        <cds-breadcrumb-item>
          <cds-breadcrumb-link href="#">Breadcrumb 4</cds-breadcrumb-link>
        </cds-breadcrumb-item>
      </cds-breadcrumb>
    `;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
