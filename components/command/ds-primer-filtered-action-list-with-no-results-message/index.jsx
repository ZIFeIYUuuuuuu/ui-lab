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
  const [filter, setFilter] = React.useState("archived");
  const visibleItems = labelItems.filter((item) => item.text.toLowerCase().includes(filter.toLowerCase()));
  const hasNoResults = visibleItems.length === 0;
  return <>
      <h1>No results message</h1>
      <div>Provide a custom message when filtering removes every item.</div>
      <FilteredActionList
    aria-label="Labels"
    className={classes.FeatureListContainer}
    filterValue={filter}
    items={visibleItems}
    message={hasNoResults ? <div className={classes.Message}>
              <h2 className={classes.MessageTitle}>No labels found</h2>
              <p className={classes.MessageDescription}>Try another search term or create a new label.</p>
            </div> : void 0}
    messageText={{
      title: "No labels found",
      description: "Try another search term or create a new label."
    }}
    onFilterChange={setFilter}
    placeholderText="Filter labels"
    textInputProps={{ leadingVisual: SearchIcon }}
  />
    </>;
};
export default Example;
