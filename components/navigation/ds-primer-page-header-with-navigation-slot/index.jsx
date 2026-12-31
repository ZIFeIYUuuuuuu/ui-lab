import classes from "./PageHeader.features.stories.module.css";
import { PageHeader, UnderlineNav } from "@primer/react";
import { CommentDiscussionIcon, GitCommitIcon, ChecklistIcon, FileDiffIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => <div className={classes.PaddingContainer}>
    <PageHeader role="banner" aria-label="Pull request title">
      <PageHeader.TitleArea>
        <PageHeader.Title>Pull request title</PageHeader.Title>
      </PageHeader.TitleArea>
      <PageHeader.Navigation>
        <UnderlineNav aria-label="Pull Request">
          <UnderlineNav.Item icon={CommentDiscussionIcon} counter="12" aria-current="page">
            Conversation
          </UnderlineNav.Item>
          <UnderlineNav.Item counter={3} icon={GitCommitIcon}>
            Commits
          </UnderlineNav.Item>
          <UnderlineNav.Item counter={7} icon={ChecklistIcon}>
            Checks
          </UnderlineNav.Item>
          <UnderlineNav.Item counter={4} icon={FileDiffIcon}>
            Files Changes
          </UnderlineNav.Item>
        </UnderlineNav>
      </PageHeader.Navigation>
    </PageHeader>
  </div>;
export default Example;
