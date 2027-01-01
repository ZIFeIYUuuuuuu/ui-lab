import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/file-uploader/index.js";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { BUTTON_KIND, BUTTON_SIZE } from "@carbon/web-components/es/components/button/button.js";
const defaultArgs = {
  accept: "image/jpeg",
  buttonKind: BUTTON_KIND.PRIMARY,
  buttonLabel: "Add file",
  disabled: false,
  labelDescription: "Max file size is 500kb. Only .jpg files are supported.",
  labelTitle: "Upload files",
  name: "",
  multiple: false,
  size: BUTTON_SIZE.MEDIUM
};
const initialArguments = defaultArgs;
const exampleTemplate = (args) => {
    const {
      accept,
      buttonKind,
      buttonLabel,
      disabled,
      labelDescription,
      labelTitle,
      multiple,
      onChange,
      name,
      size
    } = args ?? {};
    return html`
      <cds-file-uploader
        label-title="${labelTitle}"
        label-description="${labelDescription}"
        ?disabled="${disabled}">
        <cds-file-uploader-button
          button-kind="${buttonKind}"
          accept="${accept}"
          ?multiple="${multiple}"
          name="${ifDefined(name)}"
          size="${ifDefined(size)}"
          @cds-file-uploader-button-changed="${onChange}">
          ${buttonLabel}
        </cds-file-uploader-button>
      </cds-file-uploader>
    `;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
