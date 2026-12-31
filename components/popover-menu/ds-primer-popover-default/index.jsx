import { Popover, Heading, Text, Button } from "@primer/react";
import React from "react";

const Example = () => <Popover relative open={true} caret="top">
    <Popover.Content style={{ marginTop: "var(--base-size-8)" }}>
      <Heading style={{ fontSize: "var(--text-title-size-small)" }}>Popover heading</Heading>
      <Text as="p">Message about popovers</Text>
      <Button>Got it!</Button>
    </Popover.Content>
  </Popover>;
export default Example;
