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
const initialArguments = {
    ...defaultArgs,
    hideLabel: true
  };
const exampleTemplate = ({ hideLabel, label, size }) => html`
    <div id="page-body" style="display: flex">
      <cds-tree-view
        @cds-tree-node-selected=${(e) => {
    const heading = e.currentTarget.parentElement?.querySelector("h3");
    if (heading) {
      heading.innerText = `The current page is: ${e.detail.value}`;
    }
  }}
        links
        ?hide-label=${hideLabel}
        label=${label}
        size=${size}
        style="inline-size: 20rem">
        <cds-tree-node
          label="Artificial intelligence"
          href="/artificial-intelligence"
          selected
          active
          .onClick=${(event) => event.preventDefault()}></cds-tree-node>
        <cds-tree-node
          label="Blockchain"
          href="/blockchain"
          .onClick=${(event) => event.preventDefault()}></cds-tree-node>
        <cds-tree-node
          label="Business automation"
          href="/business-automation"
          .onClick=${(event) => event.preventDefault()}>
          <cds-tree-node
            label="Business process automation"
            href="/business-process-automation"
            .onClick=${(event) => event.preventDefault()}></cds-tree-node>
          <cds-tree-node
            label="Business process mapping"
            href="/business-process-mapping"
            .onClick=${(event) => event.preventDefault()}></cds-tree-node>
        </cds-tree-node>
        <cds-tree-node
          label="Business operations"
          href="/business-operations"
          .onClick=${(event) => event.preventDefault()}></cds-tree-node>
        <cds-tree-node
          label="Cloud computing"
          href="/cloud-computing"
          is-expanded
          .onClick=${(event) => event.preventDefault()}>
          <cds-tree-node
            label="Containers"
            href="/containers"
            .onClick=${(event) => event.preventDefault()}></cds-tree-node>
          <cds-tree-node
            label="Databases"
            href="/databases"
            .onClick=${(event) => event.preventDefault()}></cds-tree-node>
          <cds-tree-node
            label="DevOps"
            href="/devops"
            .onClick=${(event) => event.preventDefault()}>
            <cds-tree-node
              label="Solutions"
              href="/solutions"
              .onClick=${(event) => event.preventDefault()}></cds-tree-node>
            <cds-tree-node
              label="Case studies"
              href="/case-studies"
              .onClick=${(event) => event.preventDefault()}>
              <cds-tree-node
                label="Resources"
                href="/resources"
                .onClick=${(event) => event.preventDefault()}></cds-tree-node>
            </cds-tree-node>
          </cds-tree-node>
        </cds-tree-node>
        <cds-tree-node
          label="Data & Analytics"
          href="/data-analytics"
          is-expanded
          .onClick=${(event) => event.preventDefault()}>
          <cds-tree-node
            label="Big data"
            href="/big-data"
            .onClick=${(event) => event.preventDefault()}>
          </cds-tree-node>
          <cds-tree-node
            label="Business Intelligence"
            href="/business-intelligence"
            .onClick=${(event) => event.preventDefault()}>
          </cds-tree-node>
        </cds-tree-node>
        <cds-tree-node
          label="Models"
          is-expanded
          disabled
          href="/models"
          .onClick=${(event) => event.preventDefault()}>
          <cds-tree-node
            label="Audit"
            href="/audit"
            .onClick=${(event) => event.preventDefault()}>
          </cds-tree-node>
          <cds-tree-node
            label="Monthly data"
            href="/monthly-data"
            .onClick=${(event) => event.preventDefault()}>
          </cds-tree-node>
          <cds-tree-node
            label="Data warehouse"
            is-expanded
            href="/data-warehouse"
            .onClick=${(event) => event.preventDefault()}>
            <cds-tree-node
              label="Report samples"
              href="/report-samples"
              .onClick=${(event) => event.preventDefault()}>
            </cds-tree-node>
            <cds-tree-node
              label="Sales performance"
              href="/sales-performance"
              .onClick=${(event) => event.preventDefault()}>
            </cds-tree-node>
          </cds-tree-node>
        </cds-tree-node>
      </cds-tree-view>
      <main style="flex: 1">
        <h3>The current page is: Artificial Intelligence</h3>
      </main>
    </div>
  `;

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
