import React from "react";
import { Button, Popover, Heading, Text } from "@primer/react";

const Example = () => {
  const [open, setOpen] = React.useState(true);
  const buttonRef = React.useRef(null);
  return <>
      <Button
    style={{ marginLeft: "auto", marginRight: "auto", marginBottom: "var(--base-size-4)" }}
    ref={buttonRef}
    onClick={() => setOpen((prev) => !prev)}
  >
        Toggle Popover
      </Button>
      <Popover relative open={open} caret="top">
        <Popover.Content
    style={{ marginTop: "var(--base-size-8)" }}
    onClickOutside={() => setOpen(false)}
    ignoreClickRefs={[buttonRef]}
  >
          <Heading style={{ fontSize: "var(--text-title-size-small)" }}>Popover heading</Heading>
          <Text as="p">Message about popovers</Text>
          <Button>Got it!</Button>
        </Popover.Content>
      </Popover>
    </>;
};
export default Example;
