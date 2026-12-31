import classes from "./UnderlineNav.examples.stories.module.css";
import { Heading, StateLabel, Link, BranchName, UnderlineNav } from "@primer/react";
import { CommentDiscussionIcon, GitCommitIcon, ChecklistIcon, FileDiffIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => {
  return <div className={classes.PullRequestNavContainer}>
      <div>
        <Heading as="h1" className={classes.PullRequestTitle}>
          Switch to new UnderlineNav <span className={classes.PullRequestNumber}>#1111</span>
        </Heading>
        <div className={classes.PullRequestInfoRow}>
          <StateLabel status="pullOpened">Open</StateLabel>
          <span className={classes.PullRequestInfoText}>
            <Link href="#" muted className={classes.PullRequestInfoUser}>
              broccolinisoup
            </Link>{" "}
            wants to merge 3 commits into <BranchName href="#">main</BranchName> from{" "}
            <BranchName href="#">broccolinisoup/switch-to-new-underlineNav</BranchName>
          </span>
        </div>
      </div>
      <UnderlineNav aria-label="Pull Request">
        <UnderlineNav.Item leadingVisual={<CommentDiscussionIcon />} counter="0" aria-current="page">
          Conversation
        </UnderlineNav.Item>
        <UnderlineNav.Item counter={3} leadingVisual={<GitCommitIcon />}>
          Commits
        </UnderlineNav.Item>
        <UnderlineNav.Item counter={7} leadingVisual={<ChecklistIcon />}>
          Checks
        </UnderlineNav.Item>
        <UnderlineNav.Item counter={4} leadingVisual={<FileDiffIcon />}>
          Files Changes
        </UnderlineNav.Item>
      </UnderlineNav>
    </div>;
};
export default Example;
