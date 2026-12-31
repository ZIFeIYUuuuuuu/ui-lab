import React, { useState } from "react";
import classes from "./Card.stories.module.css";
import { Card } from "@primer/react/experimental";
import { RepoIcon } from "@primer/octicons-react";
import { Button } from "@primer/react";

const Story = ({ fullCardHitArea }) => {
    const [opened, setOpened] = useState(false);
    return <div className={classes.CardList}>
        <Card layout="compact" padding="regular" shadow={false}>
          <Card.Icon icon={RepoIcon} />
          <Card.Heading>
            <Card.Button onClick={() => setOpened(true)} fullCardHitArea={fullCardHitArea}>
              Open repository details
            </Card.Button>
          </Card.Heading>
          <Card.Description>Use a button for an action that does not navigate to another page.</Card.Description>
        </Card>
        <Card>
          <Card.Heading>
            <Card.Button disabled fullCardHitArea={fullCardHitArea}>
              Repository details unavailable
            </Card.Button>
          </Card.Heading>
          <Card.Description>A disabled primary action cannot be activated.</Card.Description>
        </Card>
        {opened && <section aria-label="Repository details">
            <h3>primer/react</h3>
            <p>{"React components for GitHub's Primer Design System."}</p>
            <Button onClick={() => setOpened(false)}>Close repository details</Button>
          </section>}
      </div>;
  };
export default function Example(){return <Story {...{ fullCardHitArea: true, children: null }}/>;}
