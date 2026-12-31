import { Tooltip, Button } from "@primer/react";
import React from "react";

const Example = () => <Tooltip text="Action unavailable: an error occurred while loading repository permissions" direction="n">
    <Button inactive>Review changes</Button>
  </Tooltip>;
export default Example;
