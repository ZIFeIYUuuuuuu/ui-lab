import classes from "./PageHeader.features.stories.module.css";
import { PageHeader, Button } from "@primer/react";
import { Hidden } from "@primer/react/experimental";
import React from "react";

const Example = () => <div className={classes.PaddingContainer}>
    <PageHeader role="banner" aria-label="Webhooks">
      <PageHeader.TitleArea>
        <PageHeader.Title as="h2">Webhooks</PageHeader.Title>
      </PageHeader.TitleArea>
      <PageHeader.Actions>
        <Hidden when={["narrow"]}>
          <Button variant="primary">New webhook</Button>
        </Hidden>
        <Hidden when={["regular", "wide"]}>
          <Button variant="primary">New</Button>
        </Hidden>
      </PageHeader.Actions>
    </PageHeader>
  </div>;
export default Example;
