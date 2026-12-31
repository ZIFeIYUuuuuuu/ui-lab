import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2025, 2025
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/menu-button/index.js";
import { html } from "lit";
const args = {
  disabled: false,
  label: "Actions",
  kind: "primary",
  size: "lg",
  menuAlignment: "bottom",
  menuBackgroundToken: "layer",
  menuBorder: false,
  tabIndex: 0
};
const initialArguments = args;
const exampleTemplate = ({
    disabled,
    kind,
    label,
    menuAlignment,
    menuBackgroundToken,
    menuBorder,
    size,
    tabIndex
  }) => html`
    <cds-menu-button
      label="${label}"
      kind=${kind}
      menu-alignment=${menuAlignment}
      menu-background-token=${menuBackgroundToken}
      ?menu-border=${menuBorder}
      size=${size}
      ?disabled=${disabled}
      tab-index=${tabIndex}>
      <cds-menu>
        <cds-menu-item label="Save" shortcut="⌘S"></cds-menu-item>
        <cds-menu-item label="Save as" shortcut="⌥⌘S"></cds-menu-item>
        <cds-menu-item label="Export as">
          <cds-menu-item-group slot="submenu">
            <cds-menu-item label="PDF"></cds-menu-item>
            <cds-menu-item label="JPG"></cds-menu-item>
            <cds-menu-item label="PNG"></cds-menu-item>
          </cds-menu-item-group>
        </cds-menu-item>
        <cds-menu-item-divider></cds-menu-item-divider>
        <cds-menu-item label="Delete" kind="danger"></cds-menu-item>
      </cds-menu>
    </cds-menu-button>
  `;

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
