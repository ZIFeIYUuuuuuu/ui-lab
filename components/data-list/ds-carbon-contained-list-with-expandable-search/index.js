import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2025, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/contained-list/index.js";
import "@carbon/web-components/es/components/button/index.js";
import "@carbon/web-components/es/components/search/index.js";
import "@carbon/web-components/es/components/tag/index.js";
import "@carbon/web-components/es/components/overflow-menu/index.js";
import "@carbon/web-components/es/components/menu/index.js";
import "@carbon/web-components/es/components/icon-button/index.js";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
const sharedArgs = {
  label: "List title",
  kind: "on-page",
  isInset: false
};
const renderContainedList = ({ id, label, kind, size, isInset }, content) => html`
  <cds-contained-list
    id=${ifDefined(id)}
    label=${ifDefined(label)}
    kind=${ifDefined(kind)}
    size=${ifDefined(size)}
    ?is-inset=${isInset}>
    ${content}
  </cds-contained-list>
`;
const initialArguments = sharedArgs;
const exampleTemplate = (args) => {
    const listId = "list-expandable-search";
    const items = ["List item 1", "List item 2", "List item 3", "List item 4"];
    return renderContainedList(
      { ...args, id: listId },
      html`
        <cds-search
          slot="action"
          expandable
          placeholder="Filter"
          label-text="Search"
          close-button-label-text="Clear search input"
          size="lg"
          @cds-search-input="${(e) => {
        const searchValue = e.detail.value.toLowerCase();
        const list = e.currentTarget.closest(
          "cds-contained-list"
        );
        const listItems = list?.querySelectorAll("cds-contained-list-item");
        listItems?.forEach((item, index) => {
          const text = items[index].toLowerCase();
          item.style.display = text.includes(searchValue) ? "" : "none";
        });
      }}">
        </cds-search>
        ${items.map(
        (item) => html`
            <cds-contained-list-item>${item}</cds-contained-list-item>
          `
      )}
      `
    );
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
