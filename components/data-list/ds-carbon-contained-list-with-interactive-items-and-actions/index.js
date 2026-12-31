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
import { iconLoader } from "@carbon/web-components/es/globals/internal/icon-loader.js";
import Close16 from "@carbon/icons/es/close/16.js";
const getActionSize = (size) => size === "xl" ? "lg" : size;
const sharedArgs = {
  label: "List title",
  kind: "on-page",
  isInset: false
};
const renderContainedList = ({ id, label, kind, size, isInset }, content) => html`
  <cds-contained-list
    id=${ifDefined(id)}
    label=${ifDefined(label)}
    kind=${ifDefined(kind)}
    size=${ifDefined(size)}
    ?is-inset=${isInset}>
    ${content}
  </cds-contained-list>
`;
const initialArguments = sharedArgs;
const exampleTemplate = (args) => renderContainedList(
    args,
    html`
        <cds-contained-list-item clickable>
          List item
          <cds-icon-button
            slot="action"
            kind="ghost"
            size=${ifDefined(getActionSize(args.size))}>
            ${iconLoader(Close16, { slot: "icon" })}
            <span slot="tooltip-content">Dismiss</span>
          </cds-icon-button>
        </cds-contained-list-item>
        <cds-contained-list-item clickable>
          List item
          <cds-icon-button
            slot="action"
            kind="ghost"
            size=${ifDefined(getActionSize(args.size))}>
            ${iconLoader(Close16, { slot: "icon" })}
            <span slot="tooltip-content">Dismiss</span>
          </cds-icon-button>
        </cds-contained-list-item>
        <cds-contained-list-item clickable>
          List item
          <cds-icon-button
            slot="action"
            kind="ghost"
            size=${ifDefined(getActionSize(args.size))}>
            ${iconLoader(Close16, { slot: "icon" })}
            <span slot="tooltip-content">Dismiss</span>
          </cds-icon-button>
        </cds-contained-list-item>
        <cds-contained-list-item clickable>
          List item
          <cds-icon-button
            slot="action"
            kind="ghost"
            size=${ifDefined(getActionSize(args.size))}>
            ${iconLoader(Close16, { slot: "icon" })}
            <span slot="tooltip-content">Dismiss</span>
          </cds-icon-button>
        </cds-contained-list-item>
      `
  );

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
