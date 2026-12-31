import { PageLayout, NavList } from "@primer/react";
import React from "react";

const Example = () => <PageLayout>
    <PageLayout.Pane position="start">
      <NavList>
        <NavList.Item href="#" inactiveText="Unavailable due to an outage">
          Item 1
        </NavList.Item>
        <NavList.Item>
          Item 2
          <NavList.SubNav>
            <NavList.Item href="#" aria-current="page">
              Sub item 1
            </NavList.Item>
            <NavList.Item href="#" inactiveText="Unavailable due to an outage">
              Sub item 2
            </NavList.Item>
          </NavList.SubNav>
        </NavList.Item>
        <NavList.Item href="#">Item 3</NavList.Item>
      </NavList>
    </PageLayout.Pane>
    <PageLayout.Content />
  </PageLayout>;
export default Example;
