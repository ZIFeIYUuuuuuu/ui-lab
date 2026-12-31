import React, { useState, useRef } from "react";
import { useFocusTrap, Button, Overlay, IconButton, Text } from "@primer/react";
import classes from "./Overlay.features.stories.module.css";
import { XIcon } from "@primer/octicons-react";

const Story = ({ open }) => {
    const [isOpen, setIsOpen] = useState(false);
    const buttonRef = useRef(null);
    const closeButtonRef = useRef(null);
    const closeOverlay = () => setIsOpen(false);
    const containerRef = useRef(null);
    useFocusTrap({
      containerRef,
      disabled: !isOpen && !open
    });
    return <div>
        <Button
      ref={buttonRef}
      onClick={() => {
        setIsOpen(!isOpen);
      }}
    >
          Open overlay with max height
        </Button>
        {isOpen || open ? <Overlay
      initialFocusRef={closeButtonRef}
      returnFocusRef={buttonRef}
      ignoreClickRefs={[buttonRef]}
      onEscape={closeOverlay}
      onClickOutside={closeOverlay}
      width="medium"
      maxHeight="large"
      overflow="auto"
      role="dialog"
      aria-modal="true"
      aria-label="Overlay with max height example"
      ref={containerRef}
    >
            <div className={classes.ScrollableContent}>
              <IconButton
      ref={closeButtonRef}
      aria-label="Close"
      onClick={closeOverlay}
      icon={XIcon}
      variant="invisible"
      className={classes.CloseButtonOverlay}
    />
              <Text as="h2">Scrollable Content</Text>
              <Text as="p">
                This overlay demonstrates the maxHeight property. The content below will be scrollable when it exceeds
                the maximum height defined by the small size token, up to the available viewport height.
              </Text>
              {Array.from({ length: 50 }, (_, i) => <Text key={`item-${i}`} as="p">
                  Content item {i + 1}: Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor
                  incididunt ut labore et dolore magna aliqua.
                </Text>)}
            </div>
          </Overlay> : null}
      </div>;
  };
export default function Example(){return <Story {...{}}/>;}
