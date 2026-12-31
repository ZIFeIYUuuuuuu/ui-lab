import React, { useState, useRef } from "react";
import { useFocusTrap, Button, Overlay, Text } from "@primer/react";
import classes from "./Overlay.features.stories.module.css";

const Story = ({ anchorSide, role, open }) => {
    const [isOpen, setIsOpen] = useState(false);
    const buttonRef = useRef(null);
    const containerRef = useRef(null);
    const confirmButtonRef = useRef(null);
    const anchorRef = useRef(null);
    const closeOverlay = () => setIsOpen(false);
    useFocusTrap({ containerRef, disabled: !isOpen, initialFocusRef: confirmButtonRef, returnFocusRef: buttonRef });
    return <div ref={anchorRef}>
        <Button ref={buttonRef} onClick={() => setIsOpen(!isOpen)}>
          open overlay
        </Button>
        {isOpen || open ? <Overlay
      initialFocusRef={confirmButtonRef}
      returnFocusRef={buttonRef}
      ignoreClickRefs={[buttonRef]}
      onEscape={closeOverlay}
      onClickOutside={closeOverlay}
      width="small"
      anchorSide={anchorSide}
      role={role}
      aria-modal={role === "dialog" ? "true" : void 0}
      aria-label={role === "dialog" ? "Confirmation screen" : void 0}
      ref={containerRef}
    >
            <div className={classes.DialogContent}>
              <Text>Are you sure?</Text>
              <Button variant="danger" onClick={closeOverlay}>
                Cancel
              </Button>
              <Button onClick={closeOverlay} ref={confirmButtonRef}>
                Confirm
              </Button>
            </div>
          </Overlay> : null}
      </div>;
  };
export default function Example(){return <Story {...{}}/>;}
