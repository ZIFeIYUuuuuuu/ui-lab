import { ScrollableRegion } from "@primer/react/experimental";
import React from "react";

const Example = () => {
  return <ScrollableRegion aria-label="Example scrollable region">
      <p>Example content that triggers overflow.</p>
      <p
    style={{
      whiteSpace: "nowrap"
    }}
  >
        The content here will not wrap at smaller screen sizes and will trigger the component to set the container as a
        region, label it, make it focusable, and make it scrollable.
      </p>
    </ScrollableRegion>;
};
export default Example;
