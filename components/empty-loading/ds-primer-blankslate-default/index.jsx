import { Blankslate } from "@primer/react/experimental";
import { BookIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => <Blankslate>
    <Blankslate.Visual>
      <BookIcon size="medium" />
    </Blankslate.Visual>
    <Blankslate.Heading>Welcome to the mona wiki!</Blankslate.Heading>
    <Blankslate.Description>
      Wikis provide a place in your repository to lay out the roadmap of your project, show the current status, and
      document software better, together.
    </Blankslate.Description>
    <Blankslate.PrimaryAction href="#">Create the first page</Blankslate.PrimaryAction>
    <Blankslate.Link href="#">Learn more about wikis</Blankslate.Link>
  </Blankslate>;
export default Example;
