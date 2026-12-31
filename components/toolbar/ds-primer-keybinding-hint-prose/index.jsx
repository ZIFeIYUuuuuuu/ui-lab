import { KeybindingHint } from "@primer/react/experimental";
import React from "react";

const Story = (args) => <p>
      Press <KeybindingHint {...args} /> to toggle between write and preview modes.
    </p>;
export default function Example(){return <Story {...{
    keys: "Mod+Shift+P",
    format: "full"
  }}/>;}
