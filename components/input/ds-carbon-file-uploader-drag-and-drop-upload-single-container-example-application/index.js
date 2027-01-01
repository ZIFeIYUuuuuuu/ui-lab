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
const dropContainerArgs = {
  accept: "image/jpeg image/png",
  disabled: false,
  labelDescription: "Max file size is 1 MB. Supported file types are .jpg and .png.",
  labelText: "Drag and drop files here or click to upload",
  labelTitle: "Upload files",
  multiple: true,
  name: ""
};
const initialArguments = {
    ...dropContainerArgs,
    accept: "image/jpeg",
    labelDescription: "Max file size is 1 MB. Only .jpg files are supported.",
    labelText: "Drag and drop a file here or click to upload",
    labelTitle: "Upload a file",
    multiple: false
  };
const exampleTemplate = ({
    accept,
    disabled,
    labelDescription,
    labelText,
    labelTitle,
    multiple,
    name,
    onChange
  }) => {
    return html`
      <cds-file-uploader
        label-title="${labelTitle}"
        label-description="${labelDescription}"
        ?disabled=${disabled}>
        <cds-file-uploader-drop-container
          accept="${accept}"
          ?disabled=${disabled}
          ?multiple=${multiple}
          name="${name}"
          @cds-file-uploader-drop-container-changed=${onChange}>
          ${labelText}
        </cds-file-uploader-drop-container>
      </cds-file-uploader>
    `;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
