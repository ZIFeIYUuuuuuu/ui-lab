import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2019, 2025
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/toggle/index.js";
import "@carbon/web-components/es/components/stack/index.js";
import { html } from "lit";
const defaultArgs = {
  labelA: "On",
  labelB: "Off",
  disabled: false,
  hideLabel: false,
  readOnly: false,
  toggled: true,
  size: null,
  labelText: "Label"
};
const initialArguments = defaultArgs;
const exampleTemplate = ({
    disabled,
    hideLabel,
    labelA,
    labelB,
    labelText,
    readOnly,
    size,
    toggled
  }) => html`
    <cds-toggle
      label-b="${labelB}"
      label-a="${labelA}"
      ?disabled="${disabled}"
      ?hideLabel="${hideLabel}"
      label-text="${labelText}"
      size="${size}"
      ?read-only=${readOnly}
      ?toggled="${toggled}"></cds-toggle>
  `;

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
