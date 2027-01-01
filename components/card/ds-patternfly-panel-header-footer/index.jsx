import React from "react";
import { Panel } from "@patternfly/react-core/dist/esm/components/Panel/Panel.js";
import { PanelMain } from "@patternfly/react-core/dist/esm/components/Panel/PanelMain.js";
import { PanelMainBody } from "@patternfly/react-core/dist/esm/components/Panel/PanelMainBody.js";
import { PanelHeader } from "@patternfly/react-core/dist/esm/components/Panel/PanelHeader.js";
import { Divider } from "@patternfly/react-core/dist/esm/components/Divider/Divider.js";
import { PanelFooter } from "@patternfly/react-core/dist/esm/components/Panel/PanelFooter.js";
export const PanelHeaderFooter = () => <Panel>
    <PanelHeader>Header content</PanelHeader>
    <Divider />
    <PanelMain>
      <PanelMainBody>Main content</PanelMainBody>
    </PanelMain>
    <PanelFooter>Footer content</PanelFooter>
  </Panel>;

export default PanelHeaderFooter;
