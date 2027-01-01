import { Tooltip, Button } from "@primer/react";
import React from "react";

const Example = () => <div>
    <Tooltip
  direction="e"
  text="Random long text that needs to be wrapped and be multipline and have some paddings around"
>
      <Button>Multiline East</Button>
    </Tooltip>
  </div>;
export default Example;
