import classes from "./Card.stories.module.css";
import { Card } from "@primer/react/experimental";
import { RepoIcon, StarIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => <ul className={classes.CardList} aria-label="Repositories">
    <li>
      <Card>
        <Card.Icon icon={RepoIcon} />
        <Card.Description>primer/react</Card.Description>
        <Card.Metadata>
          <StarIcon size={16} />
          1.2k stars
        </Card.Metadata>
      </Card>
    </li>
    <li>
      <Card>
        <Card.Icon icon={RepoIcon} />
        <Card.Description>primer/css</Card.Description>
        <Card.Metadata>
          <StarIcon size={16} />
          850 stars
        </Card.Metadata>
      </Card>
    </li>
    <li>
      <Card>
        <Card.Icon icon={RepoIcon} />
        <Card.Description>primer/octicons</Card.Description>
        <Card.Metadata>
          <StarIcon size={16} />
          2.1k stars
        </Card.Metadata>
      </Card>
    </li>
  </ul>;
export default Example;
