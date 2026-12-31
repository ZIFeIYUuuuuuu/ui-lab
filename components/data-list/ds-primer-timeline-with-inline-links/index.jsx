import { Timeline, Link } from "@primer/react";
import { GitCommitIcon } from "@primer/octicons-react";
import classes from "./Timeline.features.stories.module.css";
import React from "react";

const Example = () => <Timeline>
    <Timeline.Item>
      <Timeline.Badge>
        <GitCommitIcon aria-label="Commit" />
      </Timeline.Badge>
      <Timeline.Body>
        <Link href="#" className={classes.LinkWithBoldStyle} muted>
          Monalisa
        </Link>
        enabled auto-merge (squash)
      </Timeline.Body>
    </Timeline.Item>
  </Timeline>;
export default Example;
