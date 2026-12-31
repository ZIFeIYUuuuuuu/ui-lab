import React, { useState, useRef, useEffect, useCallback } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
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
const DEFAULT_VIRTUAL_ITEM_HEIGHT = 35;

const Example = () => {
  const [selected, setSelected] = useState([]);
  const [open, setOpen] = useState(false);
  const [renderSubset, setRenderSubset] = useState(true);
  const [filter, setFilter] = useState("");
  const [scrollContainer, setScrollContainer] = useState(null);
  const filteredItems = lotsOfItems.filter((item) => item.text.toLowerCase().startsWith(filter.toLowerCase()));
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
  const virtualizer = useVirtualizer({
    count: filteredItems.length,
    getScrollElement: () => scrollContainer ?? null,
    estimateSize: () => DEFAULT_VIRTUAL_ITEM_HEIGHT,
    overscan: 5,
    enabled: renderSubset,
    getItemKey: (index) => filteredItems[index].id,
    measureElement: (el) => {
      return el.scrollHeight;
    }
  });
  return <form>
      <FormControl>
        <FormControl.Label>Render subset of items on initial open</FormControl.Label>
        <FormControl.Caption>
          {renderSubset ? "Uses virtualization to render visible items efficiently" : `Loads all ${NUMBER_OF_ITEMS} items at once without virtualization`}
        </FormControl.Caption>
        <Checkbox
    checked={renderSubset}
    onChange={() => {
      setRenderSubset(!renderSubset);
      setTimeTakenToOpen(void 0);
    }}
  />
      </FormControl>
      <p>
        Time taken (ms) to render initial {renderSubset ? 50 : NUMBER_OF_ITEMS} items:{" "}
        {timeTakenToOpen ? <Label>{timeTakenToOpen.toFixed(2)} ms</Label> : '(click "Select Labels" to open)'}
      </p>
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
    items={renderSubset ? virtualizer.getVirtualItems().map((virtualItem) => {
      const item = filteredItems[virtualItem.index];
      return {
        ...item,
        key: item.id,
        "data-index": virtualItem.index,
        ref: (node) => {
          if (node && node.getAttribute("data-index")) {
            virtualizer.measureElement(node);
          }
        },
        style: {
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: `${virtualItem.size}px`,
          transform: `translateY(${virtualItem.start}px)`
        }
      };
    }) : filteredItems}
    selected={selected}
    onSelectedChange={setSelected}
    onFilterChange={setFilter}
    width="medium"
    height="large"
    message={filteredItems.length === 0 ? NoResultsMessage(filter) : void 0}
    overlayProps={{
      id: "select-labels-panel-dialog"
    }}
    onActiveDescendantChanged={useCallback(
      (newActivedescendant) => {
        const index = newActivedescendant?.getAttribute("data-index");
        const range = virtualizer.range;
        if (newActivedescendant === void 0) return;
        if (index && range && (Number(index) < range.startIndex || Number(index) >= range.endIndex)) {
          virtualizer.scrollToIndex(Number(newActivedescendant.getAttribute("data-index")), { align: "auto" });
        }
      },
      [virtualizer]
    )}
    focusOutBehavior="stop"
    scrollContainerRef={(node) => setScrollContainer(node)}
    actionListProps={{
      style: renderSubset ? {
        height: virtualizer.getTotalSize(),
        width: "100%",
        position: "relative"
      } : void 0
    }}
  />
      </FormControl>
    </form>;
};
export default Example;
