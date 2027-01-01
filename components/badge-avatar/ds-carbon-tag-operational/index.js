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
    ...defaultArgs,
    showIcon: true
  };
const exampleTemplate = ({ disabled, showIcon, size, text }) => {
    const togglePopover = (e) => {
      if (e instanceof PointerEvent) {
        const popoverElement = e.target?.parentElement?.parentElement;
        popoverElement?.toggleAttribute("open");
      }
      if (e instanceof KeyboardEvent) {
        if (e.key === " " || e.key === "Enter") {
          const popoverElement = e.target?.parentElement?.parentElement;
          popoverElement?.toggleAttribute("open");
        }
      }
    };
    const tags = [
      {
        type: "red",
        text: "Tag content with a long text description"
      },
      {
        type: "magenta",
        text: "Tag content"
      },
      {
        type: "purple",
        text: "Tag content"
      },
      {
        type: "blue",
        text: "Tag content"
      },
      {
        type: "cyan",
        text: "Tag content"
      },
      {
        type: "teal",
        text: "Tag content"
      },
      {
        type: "green",
        text: "Tag content"
      },
      {
        type: "gray",
        text: "Tag content"
      },
      {
        type: "cool-gray",
        text: "Tag content"
      },
      {
        type: "warm-gray",
        text: "Tag content"
      }
    ];
    return html`
      <div
        class="tag-group"
        aria-label="Operational tags"
        role="group"
        style="margin-bottom:1rem">
        ${tags.map(
      (tag) => html`<cds-operational-tag
              ?disabled="${disabled}"
              type=${tag.type}
              text="${text || tag.text}"
              size="${size}"
              >${showIcon ? iconLoader(Asleep16, { slot: "icon" }) : null}
            </cds-operational-tag>`
    )}
      </div>
      <h4>Interactive examples</h4>
      <div
        id="operational-tag"
        class="tag-group"
        style="margin-top:1rem"
        aria-label="Operational tags with Popover"
        role="group">
        <cds-popover highContrast>
          <div class="playground-trigger">
            <cds-operational-tag
              @click="${togglePopover}"
              @keydown="${togglePopover}"
              ?disabled="${disabled}"
              text="${text || `Tag content`}">
              ${showIcon ? iconLoader(Asleep16, { slot: "icon" }) : null}
            </cds-operational-tag>
          </div>
          <cds-popover-content class="popover-content">
            <div style="line-height: 0; padding: 1rem">
              <p style="font-size: 14px">Tag 1 name</p>
              <p style="font-size: 14px">Tag 2 name</p>
              <p style="font-size: 14px">Tag 3 name</p>
              <p style="font-size: 14px">Tag 4 name</p>
              <p style="font-size: 14px">Tag 5 name</p>
            </div>
          </cds-popover-content>
        </cds-popover>

        <cds-popover>
          <div class="playground-trigger">
            <cds-operational-tag
              @click="${togglePopover}"
              @keydown="${togglePopover}"
              ?disabled="${disabled}"
              text="${text || `Tag content`}">
              ${showIcon ? iconLoader(Asleep16, { slot: "icon" }) : null}
            </cds-operational-tag>
          </div>
          <cds-popover-content>
            <div class="tag-group tag-group--column">
              <cds-tag type="blue">Tag 1 name</cds-tag>
              <cds-tag type="blue">Tag 2 name</cds-tag>
              <cds-tag type="blue">Tag 3 name</cds-tag>
              <cds-tag type="blue">Tag 4 name</cds-tag>
              <cds-tag type="blue">Tag 5 name</cds-tag>
            </div>
          </cds-popover-content>
        </cds-popover>
      </div>
    `;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
