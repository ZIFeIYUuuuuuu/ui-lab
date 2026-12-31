import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2025, 2025
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/tree-view/index.js";
import "@carbon/web-components/es/components/button/index.js";
import { html } from "lit";
import { TREE_SIZE } from "@carbon/web-components/es/components/tree-view/defs.js";
const defaultArgs = {
  hideLabel: false,
  label: "Tree View",
  size: TREE_SIZE.SMALL
};
const setAllExpanded = (event, isExpanded) => {
  event.currentTarget.parentElement?.nextElementSibling?.querySelectorAll("cds-tree-node").forEach((node) => {
    node.isExpanded = isExpanded;
  });
};
const initialArguments = defaultArgs;
const exampleTemplate = ({ hideLabel, label, size }) => html`
    <div style="margin-block-end: 1rem">
      <cds-button @click=${(e) => setAllExpanded(e, true)}
        >Expand All</cds-button
      >
      <cds-button @click=${(e) => setAllExpanded(e, false)}
        >Collapse All</cds-button
      >
    </div>
    <cds-tree-view
      controlled
      ?hide-label=${hideLabel}
      label=${label}
      size=${size}>
      <cds-tree-node label="Artificial intelligence"></cds-tree-node>
      <cds-tree-node label="Blockchain"></cds-tree-node>
      <cds-tree-node label="Business automation">
        <cds-tree-node label="Business process automation"></cds-tree-node>
        <cds-tree-node label="Business process mapping"></cds-tree-node>
      </cds-tree-node>
      <cds-tree-node label="Business operations"></cds-tree-node>
      <cds-tree-node label="Cloud computing" is-expanded>
        <cds-tree-node label="Containers"></cds-tree-node>
        <cds-tree-node label="Databases"></cds-tree-node>
        <cds-tree-node label="DevOps">
          <cds-tree-node label="Solutions"></cds-tree-node>
          <cds-tree-node label="Case studies">
            <cds-tree-node label="Resources"></cds-tree-node>
          </cds-tree-node>
        </cds-tree-node>
      </cds-tree-node>
      <cds-tree-node label="Data & Analytics" is-expanded>
        <cds-tree-node label="Big data"> </cds-tree-node>
        <cds-tree-node label="Business Intelligence"> </cds-tree-node>
      </cds-tree-node>
      <cds-tree-node label="Models" is-expanded disabled>
        <cds-tree-node label="Audit"> </cds-tree-node>
        <cds-tree-node label="Monthly data"> </cds-tree-node>
        <cds-tree-node label="Data warehouse" is-expanded>
          <cds-tree-node label="Report samples"> </cds-tree-node>
          <cds-tree-node label="Sales performance"> </cds-tree-node>
        </cds-tree-node>
      </cds-tree-node>
    </cds-tree-view>
  `;

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
