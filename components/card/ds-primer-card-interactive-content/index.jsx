import classes from "./Card.stories.module.css";
import { Card } from "@primer/react/experimental";
import { RepoIcon, StarIcon, RepoForkedIcon } from "@primer/octicons-react";
import { Button, VisuallyHidden } from "@primer/react";
import React from "react";

const Example = () => {
  const repos = [{ name: "primer/react" }, { name: "primer/css" }, { name: "primer/octicons" }];
  return <ul className={classes.CardList} aria-label="Repositories">
      {repos.map((repo) => <li key={repo.name}>
          <Card>
            <Card.Icon icon={RepoIcon} />
            <Card.Description>{repo.name}</Card.Description>
            <Card.Metadata>
              <Button leadingVisual={StarIcon} size="small">
                Star <VisuallyHidden>{repo.name}</VisuallyHidden>
              </Button>
              <Button leadingVisual={RepoForkedIcon} size="small">
                Fork <VisuallyHidden>{repo.name}</VisuallyHidden>
              </Button>
            </Card.Metadata>
          </Card>
        </li>)}
    </ul>;
};
export default Example;
