import React from "react";
import { AnchoredOverlay, ActionList } from "@primer/react";

const Example = () => {
  const [open, setOpen] = React.useState(false);
  const toggle = () => setOpen(!open);
  return <AnchoredOverlay
    open={open}
    onOpen={toggle}
    onClose={toggle}
    renderAnchor={(props) => <button type="button" {...props}>
          toggle overlay
        </button>}
  >
      <ActionList role="menu">
        <ActionList.Item role="menuitem">
          Use your arrow keys
          <ActionList.TrailingVisual>↓</ActionList.TrailingVisual>
        </ActionList.Item>
        <ActionList.Item role="menuitem">
          keep going
          <ActionList.TrailingVisual>↓</ActionList.TrailingVisual>
        </ActionList.Item>
        <ActionList.Item role="menuitem">
          more more
          <ActionList.TrailingVisual>↓</ActionList.TrailingVisual>
        </ActionList.Item>
        <ActionList.Divider />
        <ActionList.Item variant="danger" role="menuitem">
          now go up!
          <ActionList.TrailingVisual>↑</ActionList.TrailingVisual>
        </ActionList.Item>
      </ActionList>
    </AnchoredOverlay>;
};
export default Example;
