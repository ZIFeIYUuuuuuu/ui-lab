import React, { useState } from "react";
import { SelectPanel, Button } from "@primer/react";
import { TriangleDownIcon } from "@primer/octicons-react";
import classes from "./SelectPanel.features.stories.module.css";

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
  const [selected, setSelected] = useState(items.slice(1, 3));
  const [filter, setFilter] = useState("");
  const filteredItems = items.filter((item) => item.text.toLowerCase().startsWith(filter.toLowerCase()));
  const [open, setOpen] = useState(false);
  return <SelectPanel
    renderAnchor={({ children, ...anchorProps }) => <Button {...anchorProps} trailingAction={TriangleDownIcon} aria-haspopup="dialog">
          <span className={classes.MutedText}>Choices:</span> {children || "None selected"}
        </Button>}
    open={open}
    onOpenChange={setOpen}
    items={filteredItems}
    selected={selected}
    onSelectedChange={setSelected}
    onFilterChange={setFilter}
    width="medium"
    message={filteredItems.length === 0 ? NoResultsMessage(filter) : void 0}
  />;
};
export default Example;
