import { ActionList, CounterLabel } from "@primer/react";
import { IssueOpenedIcon, GitPullRequestIcon, ProjectIcon, AlertIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => <ActionList>
    <ActionList.Item>
      <ActionList.LeadingVisual>
        <IssueOpenedIcon />
      </ActionList.LeadingVisual>
      Open issues
      <ActionList.TrailingVisual>
        <CounterLabel>24</CounterLabel>
      </ActionList.TrailingVisual>
    </ActionList.Item>
    <ActionList.Item>
      <ActionList.LeadingVisual>
        <GitPullRequestIcon />
      </ActionList.LeadingVisual>
      Pull requests
      <ActionList.TrailingVisual>
        <CounterLabel>8</CounterLabel>
      </ActionList.TrailingVisual>
    </ActionList.Item>
    <ActionList.Item>
      <ActionList.LeadingVisual>
        <ProjectIcon />
      </ActionList.LeadingVisual>
      Projects
      <ActionList.TrailingVisual>
        <CounterLabel>3</CounterLabel>
      </ActionList.TrailingVisual>
    </ActionList.Item>
    <ActionList.Item variant="danger">
      <ActionList.LeadingVisual>
        <AlertIcon />
      </ActionList.LeadingVisual>
      Alerts
      <ActionList.TrailingVisual>
        <CounterLabel>12</CounterLabel>
      </ActionList.TrailingVisual>
    </ActionList.Item>
  </ActionList>;
export default Example;
