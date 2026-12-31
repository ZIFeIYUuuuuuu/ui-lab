import React, { useState, useRef, useEffect } from "react";
import { Stack, Label, FormControl, SelectPanel, Button } from "@primer/react";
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
  const [selectedA, setSelectedA] = useState([]);
  const [selectedB, setSelectedB] = useState([]);
  const [filterA, setFilterA] = useState("");
  const [filterB, setFilterB] = useState("");
  const filteredItemsA = lotsOfItems.filter((item) => item.text.toLowerCase().startsWith(filterA.toLowerCase()));
  const filteredItemsB = lotsOfItems.filter((item) => item.text.toLowerCase().startsWith(filterB.toLowerCase()));
  const [openA, setOpenA] = useState(false);
  const [openB, setOpenB] = useState(false);
  const timeBeforeOpenA = useRef();
  const timeAfterOpenA = useRef();
  const [timeTakenA, setTimeTakenA] = useState();
  const onOpenChangeA = () => {
    if (!openA) timeBeforeOpenA.current = performance.now();
    setOpenA(!openA);
  };
  useEffect(
    function measureA() {
      if (openA) {
        timeAfterOpenA.current = performance.now();
        if (timeBeforeOpenA.current) setTimeTakenA(timeAfterOpenA.current - timeBeforeOpenA.current);
      }
    },
    [openA]
  );
  const timeBeforeOpenB = useRef();
  const timeAfterOpenB = useRef();
  const [timeTakenB, setTimeTakenB] = useState();
  const onOpenChangeB = () => {
    if (!openB) timeBeforeOpenB.current = performance.now();
    setOpenB(!openB);
  };
  useEffect(
    function measureB() {
      if (openB) {
        timeAfterOpenB.current = performance.now();
        if (timeBeforeOpenB.current) setTimeTakenB(timeAfterOpenB.current - timeBeforeOpenB.current);
      }
    },
    [openB]
  );
  return <Stack direction="horizontal" gap="normal">
      <form>
        <h3>Without virtualization</h3>
        <p>Time to open (ms): {timeTakenA ? <Label>{timeTakenA.toFixed(2)} ms</Label> : "(click to open)"}</p>
        <FormControl>
          <FormControl.Label>Labels ({NUMBER_OF_ITEMS} items)</FormControl.Label>
          <SelectPanel
    title="Select labels"
    placeholder="Select labels"
    subtitle={`${NUMBER_OF_ITEMS} items \u2014 no virtualization`}
    renderAnchor={({ children, ...anchorProps }) => <Button trailingAction={TriangleDownIcon} {...anchorProps} aria-haspopup="dialog">
                {children}
              </Button>}
    open={openA}
    onOpenChange={onOpenChangeA}
    items={filteredItemsA}
    selected={selectedA}
    onSelectedChange={setSelectedA}
    onFilterChange={setFilterA}
    width="medium"
    height="large"
    message={filteredItemsA.length === 0 ? NoResultsMessage(filterA) : void 0}
  />
        </FormControl>
      </form>

      <form>
        <h3>With virtualization</h3>
        <p>Time to open (ms): {timeTakenB ? <Label>{timeTakenB.toFixed(2)} ms</Label> : "(click to open)"}</p>
        <FormControl>
          <FormControl.Label>Labels ({NUMBER_OF_ITEMS} items, virtualized)</FormControl.Label>
          <SelectPanel
    title="Select labels"
    placeholder="Select labels"
    subtitle={`${NUMBER_OF_ITEMS} items \u2014 virtualized`}
    renderAnchor={({ children, ...anchorProps }) => <Button trailingAction={TriangleDownIcon} {...anchorProps} aria-haspopup="dialog">
                {children}
              </Button>}
    open={openB}
    onOpenChange={onOpenChangeB}
    items={filteredItemsB}
    selected={selectedB}
    onSelectedChange={setSelectedB}
    onFilterChange={setFilterB}
    virtualized
    width="medium"
    height="large"
    message={filteredItemsB.length === 0 ? NoResultsMessage(filterB) : void 0}
  />
        </FormControl>
      </form>
    </Stack>;
};
export default Example;
