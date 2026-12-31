import { Card } from "@primer/react/experimental";
import { RepoIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => <Card as="section">
    <Card.Icon icon={RepoIcon} />
    <Card.Heading>primer/react</Card.Heading>
    <Card.Description>
      {"Standalone cards render as a labelled <section> landmark. aria-labelledby is automatically wired to Card.Heading."}
    </Card.Description>
  </Card>;
export default Example;
