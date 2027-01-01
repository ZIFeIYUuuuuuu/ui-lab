import { Card } from "@primer/react/experimental";
import { RepoIcon, StarIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => {
  return <Card>
      <Card.Icon icon={RepoIcon} />
      <Card.Heading>primer/react</Card.Heading>
      <Card.Description>
        {"GitHub's design system implemented as React components for building consistent user interfaces."}
      </Card.Description>
      <Card.Metadata>
        <StarIcon size={16} />
        1.2k stars
      </Card.Metadata>
    </Card>;
};
export default Example;
