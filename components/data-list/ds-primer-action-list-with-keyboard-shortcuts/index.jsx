import { ActionList } from "@primer/react";
import { KeybindingHint } from "@primer/react/experimental";
import React from "react";

const Example = () => <ActionList>
    <ActionList.Item>
      New file
      <ActionList.TrailingVisual>
        <KeybindingHint keys="Mod+N" />
      </ActionList.TrailingVisual>
    </ActionList.Item>
    <ActionList.Item>
      Open file
      <ActionList.TrailingVisual>
        <KeybindingHint keys="Mod+O" />
      </ActionList.TrailingVisual>
    </ActionList.Item>
    <ActionList.Item>
      Save
      <ActionList.TrailingVisual>
        <KeybindingHint keys="Mod+S" />
      </ActionList.TrailingVisual>
    </ActionList.Item>
    <ActionList.Divider />
    <ActionList.Item variant="danger">
      Delete
      <ActionList.TrailingVisual>
        <KeybindingHint keys="Mod+D" />
      </ActionList.TrailingVisual>
    </ActionList.Item>
  </ActionList>;
export default Example;
