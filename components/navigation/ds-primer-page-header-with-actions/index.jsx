import classes from "./PageHeader.features.stories.module.css";
import { PageHeader, IconButton, Button } from "@primer/react";
import { WorkflowIcon, GraphIcon, TriangleDownIcon, GearIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => <div className={classes.PaddingContainer}>
    <PageHeader role="banner" aria-label="Title">
      <PageHeader.TitleArea>
        <PageHeader.Title>Title</PageHeader.Title>
      </PageHeader.TitleArea>
      <PageHeader.Actions>
        <IconButton aria-label="Workflows" icon={WorkflowIcon} />
        <IconButton aria-label="Insights" icon={GraphIcon} />
        <Button variant="primary" trailingVisual={TriangleDownIcon}>
          Add Item
        </Button>
        <IconButton aria-label="Settings" icon={GearIcon} />
      </PageHeader.Actions>
    </PageHeader>
  </div>;
export default Example;
