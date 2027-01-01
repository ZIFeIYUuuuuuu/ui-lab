import React from "react";
import { Panel } from "@patternfly/react-core/dist/esm/components/Panel/Panel.js";
import { PanelMain } from "@patternfly/react-core/dist/esm/components/Panel/PanelMain.js";
import { PanelMainBody } from "@patternfly/react-core/dist/esm/components/Panel/PanelMainBody.js";
import { PanelHeader } from "@patternfly/react-core/dist/esm/components/Panel/PanelHeader.js";
import { Divider } from "@patternfly/react-core/dist/esm/components/Divider/Divider.js";
import { PanelFooter } from "@patternfly/react-core/dist/esm/components/Panel/PanelFooter.js";
export const PanelScrollableHeaderFooter = () => <Panel isScrollable>
    <PanelHeader>Header content</PanelHeader>
    <Divider />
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
    <PanelFooter>Footer content</PanelFooter>
  </Panel>;

export default PanelScrollableHeaderFooter;
