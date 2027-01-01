import { ActionList, CounterLabel } from "@primer/react";
import { IssueOpenedIcon, GitPullRequestIcon, ProjectIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => <ActionList>
    <ActionList.Item>
      <ActionList.LeadingVisual>
        <IssueOpenedIcon />
      </ActionList.LeadingVisual>
      Issues
      <ActionList.TrailingVisual>
        <CounterLabel>20</CounterLabel>
      </ActionList.TrailingVisual>
    </ActionList.Item>
    <ActionList.Item>
      <ActionList.LeadingVisual>
        <GitPullRequestIcon />
      </ActionList.LeadingVisual>
      PRs
      <ActionList.TrailingVisual>
        <CounterLabel>12</CounterLabel>
      </ActionList.TrailingVisual>
    </ActionList.Item>
    <ActionList.Item>
      <ActionList.LeadingVisual>
        <ProjectIcon />
      </ActionList.LeadingVisual>
      Projects
      <ActionList.TrailingVisual>
        <CounterLabel>2</CounterLabel>
      </ActionList.TrailingVisual>
    </ActionList.Item>
  </ActionList>;
export default Example;
