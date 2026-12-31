import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/overflow-menu/index.js";
import "@carbon/web-components/es/components/overflow-menu/overflow-menu-body.js";
import "@carbon/web-components/es/components/overflow-menu/overflow-menu-item.js";
import "@carbon/web-components/es/components/menu/index.js";
import OverflowMenuVertical16 from "@carbon/icons/es/overflow-menu--vertical/16.js";
import { html } from "lit";
import { iconLoader } from "@carbon/web-components/es/globals/internal/icon-loader.js";
import { prefix } from "@carbon/web-components/es/globals/settings.js";
import { OVERFLOW_MENU_SIZE } from "@carbon/web-components/es/components/overflow-menu/overflow-menu.js";
const args = {
  flipped: false,
  iconDescription: "Options",
  open: false,
  index: 1,
  size: OVERFLOW_MENU_SIZE.MEDIUM
};
const defaultMenu = html`
  <cds-overflow-menu-item>Stop app</cds-overflow-menu-item>
  <cds-overflow-menu-item>Restart app</cds-overflow-menu-item>
  <cds-overflow-menu-item>Rename app</cds-overflow-menu-item>
  <cds-overflow-menu-item disabled>Clone and move app</cds-overflow-menu-item>
  <cds-overflow-menu-item>Edit routes and access</cds-overflow-menu-item>
  <cds-overflow-menu-item divider danger>Delete app</cds-overflow-menu-item>
`;
const renderOverflowMenu = (args2, icon, menu = defaultMenu) => {
  const { flipped, iconDescription, open, index, size } = args2 ?? {};
  return html`
    <cds-overflow-menu ?open="${open}" size="${size}" index=${index}>
      ${iconLoader(icon, {
    class: `${prefix}--overflow-menu__icon`,
    slot: "icon"
  })}
      <span slot="tooltip-content"> ${iconDescription} </span>
      <cds-overflow-menu-body ?flipped="${flipped}">
        ${menu}
      </cds-overflow-menu-body>
    </cds-overflow-menu>
  `;
};
const initialArguments = { ...args, ...{} };
const exampleTemplate = (args2) => renderOverflowMenu(args2, OverflowMenuVertical16);

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
