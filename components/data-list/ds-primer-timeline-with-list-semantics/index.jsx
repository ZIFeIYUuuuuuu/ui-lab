import { Timeline } from "@primer/react";
import { GitCommitIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => <Timeline>
    <Timeline.Item>
      <Timeline.Badge>
        <GitCommitIcon aria-label="Commit" />
      </Timeline.Badge>
      <Timeline.Body>Timeline renders as an ordered list with list items.</Timeline.Body>
    </Timeline.Item>
    <Timeline.Item>
      <Timeline.Badge>
        <GitCommitIcon aria-label="Commit" />
      </Timeline.Badge>
      <Timeline.Body>Each Timeline.Item renders as a li.</Timeline.Body>
    </Timeline.Item>
    <Timeline.Break />
    <Timeline.Item>
      <Timeline.Badge>
        <GitCommitIcon aria-label="Commit" />
      </Timeline.Badge>
      <Timeline.Body>Timeline.Break renders as a presentational li.</Timeline.Body>
    </Timeline.Item>
  </Timeline>;
export default Example;
