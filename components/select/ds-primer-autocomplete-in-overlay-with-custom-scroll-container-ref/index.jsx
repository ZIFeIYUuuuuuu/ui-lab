import React, { useRef, useState } from "react";
import classes from "./Autocomplete.features.stories.module.css";
import { AnchoredOverlay, Button, Autocomplete } from "@primer/react";

const items = [
  { text: "css", id: "0" },
  { text: "css-in-js", id: "1" },
  { text: "styled-system", id: "2" },
  { text: "javascript", id: "3" },
  { text: "typescript", id: "4" },
  { text: "react", id: "5" },
  { text: "design-systems", id: "6" }
];

const Example = () => {
  const scrollContainerRef = useRef(null);
  const inputRef = useRef(null);
  const triggerRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState();
  const handleOpen = () => {
    setIsOpen(true);
    inputRef.current && inputRef.current.focus();
  };
  const selectChange = (item) => {
    setIsOpen(false);
    if (Array.isArray(item) && item.length) setSelectedItem(item[0]);
    triggerRef.current?.focus();
  };
  return <form className={classes.FormPadding}>
      <span id="selected-item-status">Selected item: {selectedItem ? selectedItem.text : "none"}</span>

      <AnchoredOverlay
    open={isOpen}
    onOpen={handleOpen}
    onClose={() => setIsOpen(false)}
    width="large"
    focusTrapSettings={{ initialFocusRef: inputRef }}
    side="inside-top"
    anchorRef={triggerRef}
    renderAnchor={(props) => <Button {...props} aria-describedby="selected-item-status">
            open overlay
          </Button>}
    preventOverflow={false}
  >
        <Autocomplete>
          <div className={classes.OverlayFlexCol}>
            <div className={classes.OverlayInputBar}>
              <Autocomplete.Input ref={inputRef} className={classes.OverlayInput} block aria-label="Search" />
            </div>
            <div ref={scrollContainerRef} className={classes.OverlayScroll}>
              <Autocomplete.Menu
    items={items}
    selectedItemIds={[]}
    customScrollContainerRef={scrollContainerRef}
    aria-labelledby="autocompleteLabel"
    onSelectedChange={selectChange}
  />
            </div>
          </div>
        </Autocomplete>
      </AnchoredOverlay>
    </form>;
};
export default Example;
