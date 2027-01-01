import React from "react";
import { FilteredActionList } from "@primer/react/experimental";
import classes from "./FilteredActionList.stories.module.css";
import { SearchIcon } from "@primer/octicons-react";

function getColorCircle(color) {
  return function ColorCircle() {
    return <span
      className={classes.ColorCircle}
      style={{
        backgroundColor: color,
        borderColor: color
      }}
    />;
  };
}
const labelItems = [
  {
    leadingVisual: getColorCircle("#a2eeef"),
    text: "enhancement",
    id: "enhancement",
    description: "New feature or request"
  },
  {
    leadingVisual: getColorCircle("#d73a4a"),
    text: "bug",
    id: "bug",
    description: "Something is not working"
  },
  {
    leadingVisual: getColorCircle("#0cf478"),
    text: "good first issue",
    id: "good-first-issue",
    description: "Good for newcomers"
  },
  {
    leadingVisual: getColorCircle("#ffd78e"),
    text: "design",
    id: "design",
    description: "Needs design feedback"
  },
  {
    leadingVisual: getColorCircle("#ff0000"),
    text: "blocker",
    id: "blocker",
    description: "Blocking other work"
  },
  {
    leadingVisual: getColorCircle("#a4f287"),
    text: "backend",
    id: "backend",
    description: "Server-side changes"
  },
  {
    leadingVisual: getColorCircle("#8dc6fc"),
    text: "frontend",
    id: "frontend",
    description: "Client-side changes"
  }
];

const Example = () => {
  const [filter, setFilter] = React.useState("");
  const [selectedId, setSelectedId] = React.useState("backend");
  const visibleItems = labelItems.filter((item) => item.text.toLowerCase().includes(filter.toLowerCase())).map((item) => ({
    ...item,
    selected: item.id === selectedId,
    onAction: () => {
      setSelectedId(item.id);
    }
  }));
  return <>
      <h1>Radio selection</h1>
      <div>Use the radio selection variant when the selected item should be explicit.</div>
      <FilteredActionList
    aria-label="Labels"
    className={classes.FeatureListContainer}
    items={visibleItems}
    onFilterChange={setFilter}
    placeholderText="Filter labels"
    selectionVariant="radio"
    showItemDividers
    textInputProps={{ leadingVisual: SearchIcon }}
  />
    </>;
};
export default Example;
