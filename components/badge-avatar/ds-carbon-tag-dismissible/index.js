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
import { createRef, ref } from "lit/directives/ref.js";
import { html } from "lit";
import { iconLoader } from "@carbon/web-components/es/globals/internal/icon-loader.js";
import Asleep16 from "@carbon/icons/es/asleep/16.js";
import { TAG_SIZE } from "@carbon/web-components/es/components/tag/tag.js";
const defaultArgs = {
  disabled: false,
  size: TAG_SIZE.MEDIUM
};
const initialArguments = {
    ...defaultArgs,
    dismissTooltipAlignment: "bottom",
    dismissTooltipLabel: "Dismiss"
  };
const exampleTemplate = ({
    disabled,
    size,
    text,
    dismissTooltipAlignment,
    dismissTooltipLabel
  }) => {
    const tags = [
      {
        type: "red",
        text: "Tag content with a long text description",
        tagTitle: "Provide a custom title to the tag"
      },
      {
        type: "magenta",
        text: "Tag content 1"
      },
      {
        type: "purple",
        text: "Tag content 2"
      },
      {
        type: "blue",
        text: "Tag content 3"
      },
      {
        type: "cyan",
        text: "Tag content 4"
      },
      {
        type: "teal",
        text: "Tag content 5"
      },
      {
        type: "green",
        text: "Tag content 6"
      },
      {
        type: "gray",
        text: "Tag content 7"
      },
      {
        type: "cool-gray",
        text: "Tag content 8"
      },
      {
        type: "warm-gray",
        text: "Tag content 9"
      },
      {
        type: "high-contrast",
        text: "Tag content 10"
      },
      {
        type: "outline",
        text: "Tag content 11"
      }
    ];
    const tagGroupRef = createRef();
    const resetTags = () => {
      const dismissibleTags = tagGroupRef.value?.querySelectorAll("cds-dismissible-tag") ?? [];
      const tags2 = [...dismissibleTags];
      tags2.map((tag) => tag?.setAttribute("open", "true"));
    };
    return html` <div style="margin-bottom: 3rem">
        <cds-button @click="${resetTags}">Reset</cds-button>
      </div>
      <div class="tag-group" ${ref(tagGroupRef)}>
        ${tags.map(
      (tag) => html`<cds-dismissible-tag
              ?disabled="${disabled}"
              text="${text || tag.text}"
              tag-title="${tag.tagTitle}"
              type="${tag.type}"
              size="${size}"
              dismiss-tooltip-label="${dismissTooltipLabel}"
              dismiss-tooltip-alignment="${dismissTooltipAlignment}"
              >${iconLoader(Asleep16, { slot: "icon" })}
            </cds-dismissible-tag>`
    )}
      </div>`;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
