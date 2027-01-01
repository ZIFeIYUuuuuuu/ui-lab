import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2026, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/action-set/index.js";
import "@carbon/web-components/es/components/button/index.js";
import { html } from "lit";
const getActions = (numberOfButtons2, includeGhost2) => {
  const baseActions = [
    {
      kind: "secondary",
      label: "Cancel",
      onClick: () => {
      }
    },
    {
      kind: "primary",
      label: "Submit",
      onClick: () => {
      }
    }
  ];
  const ghostAction = {
    kind: "ghost",
    label: "Ghost",
    onClick: () => {
    }
  };
  const tertiaryAction = {
    kind: "tertiary",
    label: "Tertiary",
    onClick: () => {
    }
  };
  const dangerAction = {
    kind: "danger",
    label: "Danger",
    onClick: () => {
    }
  };
  let actions = [...baseActions];
  if (includeGhost2) {
    actions = [ghostAction, ...actions];
  }
  if (numberOfButtons2 === 3 && !includeGhost2) {
    actions = [tertiaryAction, ...actions];
  }
  if (numberOfButtons2 === 4) {
    if (includeGhost2) {
      actions = [ghostAction, tertiaryAction, ...baseActions];
    } else {
      actions = [tertiaryAction, ...baseActions, dangerAction];
    }
  }
  return actions;
};
const initialArguments = {
    size: "lg",
    buttonSize: "",
    disableStacking: false,
    numberOfButtons: 2,
    includeGhost: false
  };
const exampleTemplate = (args) => {
    const actions = getActions(args.numberOfButtons, args.includeGhost);
    return html`
      <div style="padding: 2rem; background: var(--cds-layer-01);">
        <h3 style="margin-bottom: 1rem;">Action Set with Actions Prop</h3>
        <cds-action-set
          size="${args.size}"
          button-size="${args.buttonSize || args.size}"
          ?disable-stacking="${args.disableStacking}"
          .actions="${actions}"></cds-action-set>
      </div>
    `;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
