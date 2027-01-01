import React from "react";
import { Truncate } from "@patternfly/react-core/dist/esm/components/Truncate/Truncate.js";
export const TruncateMiddle = () => <div className="truncate-example-resize">
    <Truncate
  content={"redhat_logo_black_and_white_reversed_simple_with_fedora_container.zip"}
  trailingNumChars={10}
  position={"middle"}
/>
  </div>;

export default TruncateMiddle;
