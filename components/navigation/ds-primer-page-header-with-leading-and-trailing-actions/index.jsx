import classes from "./PageHeader.features.stories.module.css";
import { PageHeader, IconButton } from "@primer/react";
import { SidebarExpandIcon, PencilIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => <div className={classes.PaddingContainer}>
    <PageHeader role="banner" aria-label="Title">
      <PageHeader.TitleArea>
        <PageHeader.Title>Title</PageHeader.Title>
      </PageHeader.TitleArea>
      <PageHeader.LeadingAction>
        <IconButton aria-label="Expand" icon={SidebarExpandIcon} variant="invisible" />
      </PageHeader.LeadingAction>
      <PageHeader.TrailingAction>
        <IconButton aria-label="Edit" icon={PencilIcon} variant="invisible" />
      </PageHeader.TrailingAction>
    </PageHeader>
  </div>;
export default Example;
