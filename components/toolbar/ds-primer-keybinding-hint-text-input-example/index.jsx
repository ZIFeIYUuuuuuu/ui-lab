import { FormControl, TextInput } from "@primer/react";
import { KeybindingHint } from "@primer/react/experimental";
import React from "react";

const Story = (args) => <FormControl>
      <FormControl.Label visuallyHidden>Search</FormControl.Label>
      <TextInput trailingVisual={() => <KeybindingHint {...args} />} placeholder="Search" />
    </FormControl>;
export default function Example(){return <Story {...{ keys: "/" }}/>;}
