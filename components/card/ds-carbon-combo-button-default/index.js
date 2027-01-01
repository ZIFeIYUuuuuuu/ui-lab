import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2025, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/combo-button/index.js";
import { html } from "lit";
const sharedArgs = {
  disabled: false,
  label: "Primary action",
  menuAlignment: "bottom",
  size: "lg",
  tooltipAlignment: "top",
  tooltipContent: "Additional actions"
};
const renderComboButton = ({
  disabled,
  label,
  menuAlignment,
  onClick,
  size,
  tooltipAlignment,
  tooltipContent
}, menu) => html`
  <cds-combo-button
    label=${label}
    menu-alignment=${menuAlignment}
    size=${size}
    .tooltipAlignment=${tooltipAlignment}
    .tooltipContent=${tooltipContent}
    ?disabled=${disabled}
    .onClick=${onClick}>
    ${menu}
  </cds-combo-button>
`;
const initialArguments = sharedArgs;
const exampleTemplate = (args) => renderComboButton(
    args,
    html`
        <cds-menu>
          <cds-menu-item
            label="Second action with a long label description"></cds-menu-item>
          <cds-menu-item label="Third action"></cds-menu-item>
          <cds-menu-item label="Fourth action" disabled></cds-menu-item>
          <cds-menu-item-divider></cds-menu-item-divider>
          <cds-menu-item label="Danger action" kind="danger"></cds-menu-item>
        </cds-menu>
      `
  );

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
