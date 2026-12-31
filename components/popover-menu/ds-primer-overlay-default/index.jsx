import React, { useState, useRef } from "react";
import { useFocusTrap, Button, Overlay, IconButton, Text } from "@primer/react";
import classes from "./Overlay.stories.module.css";
import { XIcon } from "@primer/octicons-react";

const Story = (args) => {
    const [isOpen, setIsOpen] = useState(false);
    const buttonRef = useRef(null);
    const confirmButtonRef = useRef(null);
    const anchorRef = useRef(null);
    const closeOverlay = () => setIsOpen(false);
    const containerRef = useRef(null);
    useFocusTrap({
      containerRef,
      disabled: !isOpen
    });
    return <div ref={anchorRef}>
        <Button
      ref={buttonRef}
      onClick={() => {
        setIsOpen(!isOpen);
      }}
    >
          Open overlay
        </Button>
        {isOpen || args.open ? <Overlay
      initialFocusRef={confirmButtonRef}
      returnFocusRef={buttonRef}
      ignoreClickRefs={[buttonRef]}
      onEscape={closeOverlay}
      onClickOutside={closeOverlay}
      width="large"
      anchorSide="inside-right"
      role="dialog"
      aria-modal="true"
      aria-label="Sample overlay"
      ref={containerRef}
    >
            <div className={classes.FullHeightContent}>
              <IconButton
      aria-label="Close"
      onClick={closeOverlay}
      icon={XIcon}
      variant="invisible"
      className={classes.CloseButtonOverlay}
    />
              <Text>Look! an overlay</Text>
            </div>
          </Overlay> : null}
      </div>;
  };
export default function Example(){return <Story {...{
    open: false,
    onClickOutside: () => {
    },
    onEscape: () => {
    },
    returnFocusRef: { current: null }
  }}/>;}
