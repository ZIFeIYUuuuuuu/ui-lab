import { Card } from "@primer/react/experimental";
import { RocketIcon, PeopleIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => {
  return <Card>
      <Card.Icon icon={RocketIcon} />
      <Card.Heading>Card Heading</Card.Heading>
      <Card.Description>This is a description of the card providing supplemental information.</Card.Description>
      <Card.Metadata>
        <PeopleIcon size={16} />3 contributors
      </Card.Metadata>
    </Card>;
};
export default Example;
