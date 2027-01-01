import React from "react";
import { Panel } from "@patternfly/react-core/dist/esm/components/Panel/Panel.js";
import { PanelMain } from "@patternfly/react-core/dist/esm/components/Panel/PanelMain.js";
import { PanelMainBody } from "@patternfly/react-core/dist/esm/components/Panel/PanelMainBody.js";
export const PanelScrollableWithAutoHeight = () => <div style={{ height: "200px" }}>
    <Panel isScrollable isAutoHeight>
      <PanelMain tabIndex={0}>
        <PanelMainBody>
          Main content
          <br />
          <br />
          Main content
          <br />
          <br />
          Main content
          <br />
          <br />
          Main content
          <br />
          <br />
          Main content
          <br />
          <br />
          Main content
          <br />
          <br />
          Main content
          <br />
          <br />
          Main content
          <br />
          <br />
          Main content
        </PanelMainBody>
      </PanelMain>
    </Panel>
  </div>;

export default PanelScrollableWithAutoHeight;
