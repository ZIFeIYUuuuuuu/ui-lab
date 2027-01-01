import React, { useState, useEffect, useRef } from "react";
import { FormControl, Checkbox, Label, SelectPanel, Button } from "@primer/react";
import { TriangleDownIcon } from "@primer/octicons-react";
import styles from "./SelectPanel.examples.stories.module.css";

const NoResultsMessage = (filter) => {
  return {
    variant: "empty",
    title: `No language found for \`${filter}\``,
    body: "Adjust your search term to find other languages"
  };
};
function getColorCircle(color) {
  return function() {
    return <div
      className={styles.ColorCircle}
      style={{
        backgroundColor: color,
        borderColor: color
      }}
    />;
  };
}
const NUMBER_OF_ITEMS = 1800;
const lotsOfItems = Array.from({ length: NUMBER_OF_ITEMS }, (_, index) => {
  if (index === 5) {
    return {
      id: index,
      text: `This is being used to show what would happen if you returned an item that needed text wrapping`,
      description: `Description ${index}`,
      leadingVisual: getColorCircle("#a2eeef")
    };
  }
  return {
    id: index,
    text: `Item ${index}`,
    description: `Description ${index}`,
    leadingVisual: getColorCircle("#a2eeef")
  };
});

const Example = () => {
  const [selected, setSelected] = useState([]);
  const [open, setOpen] = useState(false);
  const [renderSubset, setRenderSubset] = React.useState(true);
  const [filter, setFilter] = useState("");
  const filteredItems = lotsOfItems.filter((item) => item.text.toLowerCase().startsWith(filter.toLowerCase()));
  const [numberOfItemsInSubset, setNumberOfItemsInSubset] = useState(50);
  const subsetOfFiltereredItemsToRender = filteredItems.slice(0, renderSubset ? numberOfItemsInSubset : NUMBER_OF_ITEMS);
  useEffect(function loadMoreItemsOnScrollEnd() {
    const scrollContainer = document.querySelector('#select-labels-panel-dialog [role="listbox"]')?.parentElement;
    const handler = (event) => {
      const container = event.target;
      if (container.scrollTop === container.scrollHeight - container.offsetHeight) {
        setNumberOfItemsInSubset(numberOfItemsInSubset + 50);
      }
    };
    if (scrollContainer) scrollContainer.addEventListener("scroll", handler);
    return () => scrollContainer?.removeEventListener("scroll", handler);
  });
  const timeBeforeOpen = useRef();
  const timeAfterOpen = useRef();
  const [timeTakenToOpen, setTimeTakenToOpen] = useState();
  const onOpenChange = () => {
    if (!open) timeBeforeOpen.current = performance.now();
    setOpen(!open);
  };
  useEffect(
    function measureTimeAfterOpen() {
      if (open) {
        timeAfterOpen.current = performance.now();
        if (timeBeforeOpen.current) setTimeTakenToOpen(timeAfterOpen.current - timeBeforeOpen.current);
      }
    },
    [open]
  );
  return <form>
      <FormControl>
        <FormControl.Label>Render subset of items on initial open</FormControl.Label>
        <FormControl.Caption>
          {renderSubset ? "Loads more items on scroll" : `Loads all ${NUMBER_OF_ITEMS} items at once`}
        </FormControl.Caption>
        <Checkbox
    checked={renderSubset}
    onChange={() => {
      setRenderSubset(!renderSubset);
      setTimeTakenToOpen(void 0);
      setNumberOfItemsInSubset(50);
    }}
  />
      </FormControl>
      <p>
        Time taken (ms) to render initial {renderSubset ? 50 : NUMBER_OF_ITEMS} items:{" "}
        {timeTakenToOpen ? <Label>{timeTakenToOpen.toFixed(2)} ms</Label> : '(click "Select Labels" to open)'}
      </p>
      <p>Known bug: Scroll resets to top when the items change.</p>

      <FormControl>
        <FormControl.Label>Labels</FormControl.Label>
        <SelectPanel
    title="Select labels"
    placeholder="Select labels"
    subtitle="Use labels to organize issues and pull requests"
    renderAnchor={({ children, ...anchorProps }) => <Button trailingAction={TriangleDownIcon} {...anchorProps} aria-haspopup="dialog">
              {children}
            </Button>}
    open={open}
    onOpenChange={onOpenChange}
    items={subsetOfFiltereredItemsToRender}
    selected={selected}
    onSelectedChange={setSelected}
    onFilterChange={setFilter}
    width="medium"
    height="large"
    message={filteredItems.length === 0 ? NoResultsMessage(filter) : void 0}
    overlayProps={{
      id: "select-labels-panel-dialog"
    }}
  />
      </FormControl>
    </form>;
};
export default Example;
