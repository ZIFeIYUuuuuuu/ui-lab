import React, { useState } from "react";
import { SelectPanel, Button } from "@primer/react";
import { TriangleDownIcon } from "@primer/octicons-react";
import classes from "./SelectPanel.features.stories.module.css";

function getColorCircle(color) {
  return function() {
    return <div
      className={classes.ColorCircle}
      style={{
        backgroundColor: color,
        borderColor: color
      }}
    />;
  };
}
const items = [
  { leadingVisual: getColorCircle("#a2eeef"), text: "enhancement", id: 1 },
  { leadingVisual: getColorCircle("#d73a4a"), text: "bug", id: 2 },
  { leadingVisual: getColorCircle("#0cf478"), text: "good first issue", id: 3 },
  { leadingVisual: getColorCircle("#ffd78e"), text: "design", id: 4 },
  { leadingVisual: getColorCircle("#ff0000"), text: "blocker", id: 5 },
  { leadingVisual: getColorCircle("#a4f287"), text: "backend", id: 6 },
  { leadingVisual: getColorCircle("#8dc6fc"), text: "frontend", id: 7 }
];

const Example = () => {
  const [selected, setSelected] = useState(void 0);
  const [filter, setFilter] = useState("");
  const [open, setOpen] = useState(false);
  const filteredItems = items.filter((item) => item.text.toLowerCase().startsWith(filter.toLowerCase()));
  return <SelectPanel
    variant="modal"
    title="Select labels"
    placeholder="Select labels"
    subtitle="Use labels to organize issues and pull requests"
    renderAnchor={({ children, ...anchorProps }) => <Button trailingAction={TriangleDownIcon} {...anchorProps} aria-haspopup="dialog">
          {children}
        </Button>}
    open={open}
    onOpenChange={setOpen}
    items={filteredItems}
    selected={selected}
    onSelectedChange={setSelected}
    onCancel={() => {
    }}
    onFilterChange={setFilter}
    width="medium"
  />;
};
export default Example;
