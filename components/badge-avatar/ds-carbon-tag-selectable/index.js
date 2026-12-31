import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/tag/index.js";
import "@carbon/web-components/es/components/popover/index.js";
import "@carbon/web-components/es/components/ai-label/index.js";
import "@carbon/web-components/es/components/button/index.js";
import "@carbon/web-components/es/components/icon-button/index.js";
import { html } from "lit";
import { iconLoader } from "@carbon/web-components/es/globals/internal/icon-loader.js";
import Asleep16 from "@carbon/icons/es/asleep/16.js";
import { TAG_SIZE } from "@carbon/web-components/es/components/tag/tag.js";
const defaultArgs = {
  disabled: false,
  size: TAG_SIZE.MEDIUM
};
const initialArguments = {
    ...defaultArgs
  };
const exampleTemplate = ({ disabled, size, text }) => {
    const tags = [
      {
        id: 1,
        text: "Tag content with a long text description",
        selected: false
      },
      {
        id: 2,
        text: "Tag content 1",
        selected: true
      },
      {
        id: 3,
        text: "Tag content 2",
        selected: false
      },
      {
        id: 4,
        text: "Tag content 3",
        selected: false
      }
    ];
    return html` <div
      class="tag-group"
      aria-label="Selectable tags"
      role="group">
      ${tags.map(
      (tag) => html`<cds-selectable-tag
            ?disabled="${disabled}"
            ?selected="${tag.selected}"
            id="${tag.id}"
            text="${text || tag.text}"
            size="${size}"
            >${iconLoader(Asleep16, { slot: "icon" })}
          </cds-selectable-tag>`
    )}
    </div>`;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
