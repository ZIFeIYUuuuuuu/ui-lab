import React from "react";
import { Page } from "@patternfly/react-core/dist/esm/components/Page/Page.js";
import { PageHeader } from "@patternfly/react-core/dist/esm/components/Page/PageHeader.js";
import { PageSection } from "@patternfly/react-core/dist/esm/components/Page/PageSection.js";
import { PageSidebar } from "@patternfly/react-core/dist/esm/components/Page/PageSidebar.js";
import { PageSidebarBody } from "@patternfly/react-core/dist/esm/components/Page/PageSidebarBody.js";
export const PageCustomHeader = () => {
  const sidebar = <PageSidebar isSidebarOpen id="custom-header-vertical-sidebar">
      <PageSidebarBody>Navigation</PageSidebarBody>
    </PageSidebar>;
  return <Page masthead={<PageHeader>Custom page header</PageHeader>} sidebar={sidebar}>
      <PageSection aria-labelledby="custom-header-section">
        <h2 id="custom-header-section">Page content</h2>
      </PageSection>
    </Page>;
};

export default PageCustomHeader;
