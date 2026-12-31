import { PageLayout, NavList } from "@primer/react";
import React from "react";

const Example = () => <PageLayout>
    <PageLayout.Pane position="start">
      <NavList>
        <NavList.Heading>Settings</NavList.Heading>
        <NavList.Group title="Account">
          <NavList.Item href="#" aria-current="page">
            Profile
          </NavList.Item>
          <NavList.Item href="#">Appearance</NavList.Item>
        </NavList.Group>
        <NavList.Group title="Security">
          <NavList.Item href="#">Password and authentication</NavList.Item>
          <NavList.Item href="#">Sessions</NavList.Item>
        </NavList.Group>
      </NavList>
    </PageLayout.Pane>
    <PageLayout.Content />
  </PageLayout>;
export default Example;
