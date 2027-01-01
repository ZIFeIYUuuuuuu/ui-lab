import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2019, 2023
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/modal/index.js";
import "@carbon/web-components/es/components/structured-list/index.js";
import "@carbon/web-components/es/components/ai-label/index.js";
import "@carbon/web-components/es/components/icon-button/index.js";
import "@carbon/web-components/es/components/form/index.js";
import "@carbon/web-components/es/components/select/index.js";
import "@carbon/web-components/es/components/textarea/index.js";
import "@carbon/web-components/es/components/combo-box/index.js";
import "@carbon/web-components/es/components/checkbox/index.js";
import "@carbon/web-components/es/components/multi-select/index.js";
import { html } from "lit";
const toggleButton = (event) => {
  event.currentTarget.parentElement?.querySelector("cds-modal")?.toggleAttribute("open");
};
const defaultArgs = {
  alert: false,
  ariaLabel: "",
  closeButtonLabel: "Close",
  danger: false,
  fullWidth: false,
  hasScrollingContent: false,
  modalHeading: "Add a custom domain",
  modalLabel: "",
  numberOfButtons: 2,
  open: true,
  passiveModal: false,
  preventCloseOnClickOutside: true,
  primaryButtonDisabled: false,
  size: null,
  loadingStatus: "inactive",
  loadingDescription: "",
  loadingIconDescription: "Loading",
  shouldSubmitOnEnter: false
};
const initialArguments = {
    ...defaultArgs,
    passiveModal: true,
    modalHeading: "You are now signed out."
  };
const exampleTemplate = ({
    ariaLabel,
    open,
    closeButtonLabel,
    hasScrollingContent,
    fullWidth,
    modalHeading,
    modalLabel,
    preventCloseOnClickOutside,
    size
  }) => html`
    <cds-modal
      aria-label=${ariaLabel}
      ?prevent-close-on-click-outside=${preventCloseOnClickOutside}
      size="${size}"
      ?open=${open}
      ?full-width=${fullWidth}
      ?has-scrolling-content="${hasScrollingContent}">
      <cds-modal-header>
        <cds-modal-close-button
          close-button-label=${closeButtonLabel}></cds-modal-close-button>
        ${modalLabel && html`<cds-modal-label>${modalLabel}</cds-modal-label>`}
        <cds-modal-heading>${modalHeading}</cds-modal-heading>
      </cds-modal-header>
      <cds-modal-body></cds-modal-body>
    </cds-modal>
    <cds-button @click="${toggleButton}">Launch modal</cds-button>
  `;

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
