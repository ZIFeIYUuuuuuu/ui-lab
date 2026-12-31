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
        <cds-menu-item label="Create service request"></cds-menu-item>
        <cds-menu-item label="Create work order"></cds-menu-item>
        <cds-menu-item-divider></cds-menu-item-divider>
        <cds-menu-item label="Add plan"></cds-menu-item>
        <cds-menu-item label="Add flag"></cds-menu-item>
        <cds-menu-item-divider></cds-menu-item-divider>
        <cds-menu-item label="Edit source location"></cds-menu-item>
        <cds-menu-item label="Recalculate source"></cds-menu-item>
      </cds-menu>
    </cds-menu-button>
  `;

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
