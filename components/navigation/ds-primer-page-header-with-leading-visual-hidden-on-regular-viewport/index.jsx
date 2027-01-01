import classes from "./PageHeader.features.stories.module.css";
import { PageHeader, Label } from "@primer/react";
import { GitPullRequestIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => <div className={classes.PaddingContainer}>
      <PageHeader role="banner" aria-label="Title">
        <PageHeader.TitleArea>
          <PageHeader.LeadingVisual hidden={{ regular: true }}>
            <GitPullRequestIcon />
          </PageHeader.LeadingVisual>
          <PageHeader.Title>Title</PageHeader.Title>
          <PageHeader.TrailingVisual>
            <Label>Beta</Label>
          </PageHeader.TrailingVisual>
        </PageHeader.TitleArea>
      </PageHeader>
    </div>;
export default Example;
