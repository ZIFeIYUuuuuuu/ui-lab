import { Breadcrumbs } from "@primer/react";
import React from "react";

const Example = () => <Breadcrumbs overflow="menu-with-root">
    <Breadcrumbs.Item href="#">github</Breadcrumbs.Item>
    <Breadcrumbs.Item href="#">Teams</Breadcrumbs.Item>
    <Breadcrumbs.Item href="#">Engineering</Breadcrumbs.Item>
    <Breadcrumbs.Item href="#">core-productivity</Breadcrumbs.Item>
    <Breadcrumbs.Item href="#">collaboration-workflows-flex</Breadcrumbs.Item>
    <Breadcrumbs.Item href="#" selected>
      global-navigation-reviewers
    </Breadcrumbs.Item>
  </Breadcrumbs>;
export default Example;
