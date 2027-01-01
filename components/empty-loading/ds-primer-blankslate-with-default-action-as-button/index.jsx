import { Blankslate } from "@primer/react/experimental";
import { BookIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => <Blankslate>
    <Blankslate.Visual>
      <BookIcon size="medium" />
    </Blankslate.Visual>
    <Blankslate.Heading>Blankslate heading</Blankslate.Heading>
    <Blankslate.Description>Use it to provide information when no dynamic content exists.</Blankslate.Description>
    <Blankslate.DefaultAction>Default action</Blankslate.DefaultAction>
  </Blankslate>;
export default Example;
