import { PageLayout, NavList } from "@primer/react";
import { RepoIcon, PeopleIcon, PackageIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => <PageLayout>
    <PageLayout.Pane position="start">
      <NavList>
        <NavList.Item defaultOpen>
          <NavList.LeadingVisual>
            <RepoIcon />
          </NavList.LeadingVisual>
          Repository
          <NavList.SubNav>
            <NavList.Item href="#" aria-current="page">
              Code
            </NavList.Item>
            <NavList.Item href="#">Issues</NavList.Item>
          </NavList.SubNav>
        </NavList.Item>
        <NavList.Item defaultOpen>
          <NavList.LeadingVisual>
            <PeopleIcon />
          </NavList.LeadingVisual>
          Community
          <NavList.SubNav>
            <NavList.Item href="#">Discussions</NavList.Item>
            <NavList.Item href="#">Contributors</NavList.Item>
          </NavList.SubNav>
        </NavList.Item>
        <NavList.Item href="#">
          <NavList.LeadingVisual>
            <PackageIcon />
          </NavList.LeadingVisual>
          Packages
        </NavList.Item>
      </NavList>
    </PageLayout.Pane>
    <PageLayout.Content />
  </PageLayout>;
export default Example;
