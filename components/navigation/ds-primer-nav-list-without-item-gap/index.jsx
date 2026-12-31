import { FeatureFlags } from "@primer/react/experimental";
import { PageLayout, NavList } from "@primer/react";
import React from "react";

const Example = () => <FeatureFlags flags={{ primer_react_action_list_item_gap: true }}>
      <PageLayout>
        <PageLayout.Pane position="start">
          <NavList disableItemGap>
            <NavList.Item href="#" aria-current="page">
              Home
            </NavList.Item>
            <NavList.Item defaultOpen href="#">
              About
              <NavList.SubNav>
                <NavList.Item href="#">Team</NavList.Item>
                <NavList.Item href="#">History</NavList.Item>
              </NavList.SubNav>
            </NavList.Item>
            <NavList.Item href="#">Contact</NavList.Item>
          </NavList>
        </PageLayout.Pane>
      </PageLayout>
    </FeatureFlags>;
export default Example;
