import React, { useState, useRef } from "react";
import { Button, Overlay, ActionList } from "@primer/react";

const Story = ({ anchorSide, open }) => {
    const [isOpen, setIsOpen] = useState(false);
    const buttonRef = useRef(null);
    return <>
        <Button ref={buttonRef} style={{ position: "relative" }} onClick={() => setIsOpen(!isOpen)}>
          open overlay
        </Button>
        {isOpen || open ? <Overlay
      returnFocusRef={buttonRef}
      height="auto"
      width="small"
      ignoreClickRefs={[buttonRef]}
      onEscape={() => setIsOpen(false)}
      onClickOutside={() => setIsOpen(false)}
      anchorSide={anchorSide}
      role="none"
    >
            <ActionList role="menu">
              <ActionList.Item role="menuitem">Copy link</ActionList.Item>
              <ActionList.Item role="menuitem">Quote reply</ActionList.Item>
              <ActionList.Item role="menuitem">Reference in new issue</ActionList.Item>
              <ActionList.Item role="menuitem">Edit</ActionList.Item>
              <ActionList.Divider />
              <ActionList.Item variant="danger" role="menuitem">
                Delete
              </ActionList.Item>
            </ActionList>
          </Overlay> : null}
      </>;
  };
export default function Example(){return <Story {...{}}/>;}
