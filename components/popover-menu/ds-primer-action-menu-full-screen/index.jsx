import React from "react";
import classes from "./ActionMenu.examples.stories.module.css";
import { ActionMenu, ActionList } from "@primer/react";

const Example = () => {
  const [open, setOpen] = React.useState(false);
  return <div className={classes.CenteredFlexContainer}>
      <ActionMenu open={open} onOpenChange={setOpen}>
        <ActionMenu.Button>Menu</ActionMenu.Button>
        <ActionMenu.Overlay
    width="large"
    align="center"
    preventOverflow={false}
    variant={{ regular: "anchored", narrow: "fullscreen" }}
  >
          <ActionList>
            <ActionList.Item>Option 1</ActionList.Item>
            <ActionList.Item>Option 2</ActionList.Item>
            <ActionList.Item>Option 2</ActionList.Item>
            <ActionList.Item>Option 2</ActionList.Item>
            <ActionList.Item>Option 2</ActionList.Item>
            <ActionList.Item>Option 2</ActionList.Item>
            <ActionList.Item>Option 2</ActionList.Item>
            <ActionList.Item>Option 2</ActionList.Item>
          </ActionList>
        </ActionMenu.Overlay>
      </ActionMenu>
    </div>;
};
export default Example;
