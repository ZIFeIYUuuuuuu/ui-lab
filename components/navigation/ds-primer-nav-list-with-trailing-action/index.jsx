import { PageLayout, NavList } from "@primer/react";
import { FileDirectoryIcon, ArrowLeftIcon, ArrowRightIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => {
  return <PageLayout>
      <PageLayout.Pane position="start">
        <NavList>
          <NavList.Item>
            <NavList.LeadingVisual>
              <FileDirectoryIcon />
            </NavList.LeadingVisual>
            Item 1
            <NavList.TrailingAction label="Expand sidebar" icon={ArrowLeftIcon} />
          </NavList.Item>
          <NavList.Item>
            Item 2
            <NavList.TrailingAction as="a" href="#" label="Some action" icon={ArrowRightIcon} />
          </NavList.Item>
        </NavList>
      </PageLayout.Pane>
    </PageLayout>;
};
export default Example;
