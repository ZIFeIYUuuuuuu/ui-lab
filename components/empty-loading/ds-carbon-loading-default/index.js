import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/loading/index.js";
import { html } from "lit";
const defaultArgs = {
  active: true,
  description: "Loading account settings",
  withOverlay: false,
  small: false
};
const initialArguments = defaultArgs;
const exampleTemplate = ({ active, description, withOverlay, small }) => html`
    <cds-loading
      ?active=${active}
      description=${description}
      ?small=${small}
      ?overlay=${withOverlay}></cds-loading>
  `;

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
