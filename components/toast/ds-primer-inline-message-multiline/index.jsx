import { InlineMessage } from "@primer/react/experimental";
import React from "react";

const Example = () => {
  return <div
    style={{
      maxWidth: "30ch"
    }}
  >
      <InlineMessage variant="success">An example inline message that spans multiple lines</InlineMessage>
    </div>;
};
export default Example;
