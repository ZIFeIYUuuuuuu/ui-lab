import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2025, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/contained-list/index.js";
import "@carbon/web-components/es/components/button/index.js";
import "@carbon/web-components/es/components/search/index.js";
import "@carbon/web-components/es/components/tag/index.js";
import "@carbon/web-components/es/components/overflow-menu/index.js";
import "@carbon/web-components/es/components/menu/index.js";
import "@carbon/web-components/es/components/icon-button/index.js";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
const sharedArgs = {
  label: "List title",
  kind: "on-page",
  isInset: false
};
const defaultArgs = {
  ...sharedArgs,
  size: "lg"
};
const initialArguments = defaultArgs;
const exampleTemplate = ({ label, kind, size, isInset }) => html`
    ${Array.from({ length: 4 }).map(
    (_, i) => html`
        <cds-contained-list
          label="${label}"
          kind="${kind}"
          size="${ifDefined(size)}"
          ?is-inset="${isInset}">
          ${Array.from({ length: 8 }).map(
      (_2, j) => html`
              <cds-contained-list-item key="${i}-${j}">
                List item
              </cds-contained-list-item>
            `
    )}
        </cds-contained-list>
      `
  )}
  `;

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
