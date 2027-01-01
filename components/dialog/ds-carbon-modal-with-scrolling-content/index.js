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
    modalLabel: "Account Resources",
    hasScrollingContent: true
  };
const exampleTemplate = (args) => {
    const {
      alert,
      ariaLabel,
      danger,
      open,
      closeButtonLabel,
      hasScrollingContent,
      fullWidth,
      modalHeading,
      modalLabel,
      numberOfButtons,
      passiveModal,
      preventCloseOnClickOutside,
      primaryButtonDisabled,
      size,
      loadingDescription,
      loadingStatus,
      loadingIconDescription,
      shouldSubmitOnEnter
    } = args ?? {};
    return html`
      <cds-modal
        aria-label=${ariaLabel}
        ?prevent-close-on-click-outside=${preventCloseOnClickOutside}
        ?alert=${alert}
        size="${size}"
        ?open=${open}
        ?full-width=${fullWidth}
        ?has-scrolling-content="${hasScrollingContent}"
        loading-description="${loadingDescription}"
        loading-status="${loadingStatus}"
        loading-icon-description="${loadingIconDescription}"
        ?should-submit-on-enter="${shouldSubmitOnEnter}">
        <cds-modal-header>
          <cds-modal-close-button
            close-button-label=${closeButtonLabel}></cds-modal-close-button>
          ${modalLabel && html`<cds-modal-label>${modalLabel}</cds-modal-label>`}
          <cds-modal-heading>${modalHeading}</cds-modal-heading>
        </cds-modal-header>
        <cds-modal-body>
          <cds-modal-body-content description>
            Custom domains direct requests for your apps in this Cloud Foundry
            organization to a URL that you own. A custom domain can be a shared
            domain, a shared subdomain, or a shared domain and host.
          </cds-modal-body-content>
          <cds-modal-body-content description style="margin-bottom: 2rem;">
            Domain mappings provide the URL route to your Code Engine
            application or function within a project. With Code Engine, these
            mappings are automatically created, by default, whenever you deploy
            an application or create a function. However, you can map your own
            custom domain to a Code Engine application or function. This option
            routes requests from your custom URL to your application or
            function. You can use the Code Engine CLI.
          </cds-modal-body-content>

          <div style="margin-bottom: 24px;">
            <cds-text-input
              data-modal-primary-focus
              placeholder="For example, GitHub.com"
              label="Domain name">
            </cds-text-input>
          </div>
          <div style="margin-bottom: 24px;">
            <cds-select label-text="Domain name" placeholder="US South">
              <cds-select-item value="us-south">Option 1</cds-select-item>
              <cds-select-item value="us-east">Option 2</cds-select-item>
            </cds-select>
          </div>
          <div style="margin-bottom: 24px;">
            <cds-combo-box
              autoalign
              title-text="Permissions (Example of Floating UI)">
              <cds-combo-box-item value="viewer">Viewer</cds-combo-box-item>
              <cds-combo-box-item value="editor">Editor</cds-combo-box-item>
              <cds-combo-box-item value="manager">Manager</cds-combo-box-item>
            </cds-combo-box>
          </div>
          <div style="margin-bottom: 24px;">
            <cds-multi-select
              label="Choose Options"
              title-text="Mapping Domain">
              <cds-multi-select-item value="cloud-foundry"
                >Cloud Foundry</cds-multi-select-item
              >
              <cds-multi-select-item value="kubernetes-ingress"
                >Kubernetes Ingress</cds-multi-select-item
              >
              <cds-multi-select-item value="vpc-load-balancer"
                >VPC Load Balancer</cds-multi-select-item
              >
            </cds-multi-select>
          </div>
        </cds-modal-body>
        ${passiveModal ? `` : html` <cds-modal-footer>
              ${numberOfButtons > 2 ? html` <cds-modal-footer-button kind="secondary"
                    >Keep both</cds-modal-footer-button
                  >` : ``}
              ${numberOfButtons >= 2 ? html` <cds-modal-footer-button
                    kind="secondary"
                    ?data-modal-close=${numberOfButtons === 2}
                    >${numberOfButtons === 2 ? html`Cancel` : "Rename"}</cds-modal-footer-button
                  >` : ``}

              <cds-modal-footer-button
                ?disabled=${primaryButtonDisabled}
                kind="${danger ? "danger" : "primary"}"
                >Add</cds-modal-footer-button
              >
            </cds-modal-footer>`}
      </cds-modal>
      <cds-button @click="${toggleButton}">Launch modal</cds-button>
    `;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
