import { ActionList } from "@primer/react";
import classes from "./KeybindingHint.examples.stories.module.css";
import { KeybindingHint } from "@primer/react/experimental";
import React from "react";

const Story = (args) => <ActionList className={classes.ActionListExample}>
      <ActionList.Item>Add comment</ActionList.Item>
      <ActionList.Item>
        Copy text{" "}
        <ActionList.TrailingVisual>
          <KeybindingHint {...args} />
        </ActionList.TrailingVisual>
      </ActionList.Item>
      <ActionList.Item>Cancel</ActionList.Item>
    </ActionList>;
export default function Example(){return <Story {...{ keys: "Mod+c" }}/>;}
