import React, { useState, useRef } from "react";
import { useFocusTrap, Button, Overlay, IconButton, Text } from "@primer/react";
import classes from "./Overlay.features.stories.module.css";
import { XIcon } from "@primer/octicons-react";

const Story = ({ right, role, open }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [direction, setDirection] = useState(right ? "right" : "left");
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
        setDirection("left");
      }}
    >
          Open left overlay
        </Button>
        <Button
      ref={buttonRef}
      onClick={() => {
        setIsOpen(!isOpen);
        setDirection("right");
      }}
      style={{
        marginTop: "8px"
      }}
    >
          Open right overlay
        </Button>
        {isOpen || open ? direction === "left" ? <Overlay
      initialFocusRef={confirmButtonRef}
      returnFocusRef={buttonRef}
      ignoreClickRefs={[buttonRef]}
      onEscape={closeOverlay}
      onClickOutside={closeOverlay}
      width="auto"
      anchorSide="inside-right"
      role={role}
      aria-modal={role === "dialog" ? "true" : void 0}
      aria-label={role === "dialog" ? "Left aligned overlay" : void 0}
      ref={containerRef}
    >
              <div className={classes.ResponsiveWidthContainer}>
                <div className={classes.OverlayFullHeight}>
                  <IconButton
      aria-label="Close"
      onClick={closeOverlay}
      icon={XIcon}
      variant="invisible"
      className={classes.CloseButtonLeft}
    />
                  <Text>Look! left aligned</Text>
                </div>
              </div>
            </Overlay> : <Overlay
      initialFocusRef={confirmButtonRef}
      returnFocusRef={buttonRef}
      ignoreClickRefs={[buttonRef]}
      onEscape={closeOverlay}
      onClickOutside={closeOverlay}
      width="auto"
      anchorSide={"inside-left"}
      right={0}
      position="fixed"
      role={role}
      aria-modal={role === "dialog" ? "true" : void 0}
      aria-label={role === "dialog" ? "Right aligned overlay" : void 0}
      ref={containerRef}
    >
              <div className={classes.ResponsiveWidthContainer}>
                <div className={classes.OverlayFullHeight}>
                  <IconButton
      aria-label="Close"
      onClick={closeOverlay}
      icon={XIcon}
      variant="invisible"
      className={classes.CloseButtonRight}
    />
                  <Text>Look! right aligned</Text>
                </div>
              </div>
            </Overlay> : null}
      </div>;
  };
export default function Example(){return <Story {...{}}/>;}
