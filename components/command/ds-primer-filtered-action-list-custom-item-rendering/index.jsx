import React from "react";
import { FilteredActionList } from "@primer/react/experimental";
import classes from "./FilteredActionList.stories.module.css";
import { SearchIcon } from "@primer/octicons-react";
import { ActionList } from "@primer/react";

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
function getTrailingVisualContent(trailingVisual) {
  if (typeof trailingVisual === "string" || typeof trailingVisual === "number" || React.isValidElement(trailingVisual)) {
    return trailingVisual;
  }
  return null;
}
const customRenderItem = (item) => {
  const {
    description,
    leadingVisual: LeadingVisual,
    selected,
    text,
    trailingVisual,
    onAction,
    id,
    children,
    ...rest
  } = item;
  const trailingVisualContent = getTrailingVisualContent(trailingVisual);
  return <ActionList.Item
    role="option"
    selected={selected}
    data-id={id}
    onSelect={(e) => {
      if (typeof onAction === "function") {
        onAction(item, e);
      }
    }}
    {...rest}
  >
      {LeadingVisual ? <ActionList.LeadingVisual>
          <LeadingVisual />
        </ActionList.LeadingVisual> : null}
      {children}
      <span className={classes.CustomItemText}>
        {text}
        {description ? <span className={classes.CustomItemDescription}>{description}</span> : null}
      </span>
      {trailingVisualContent ? <ActionList.TrailingVisual>{trailingVisualContent}</ActionList.TrailingVisual> : null}
    </ActionList.Item>;
};

const Example = () => {
  const [filter, setFilter] = React.useState("");
  const visibleItems = labelItems.filter((item) => item.text.toLowerCase().includes(filter.toLowerCase())).map((item) => ({
    ...item,
    renderItem: customRenderItem,
    trailingVisual: item.id === "bug" ? "Required" : void 0
  }));
  return <>
      <h1>Custom item rendering</h1>
      <div>Use renderItem to customize how each item is displayed.</div>
      <FilteredActionList
    aria-label="Labels"
    className={classes.FeatureListContainer}
    items={visibleItems}
    onFilterChange={setFilter}
    placeholderText="Filter labels"
    showItemDividers
    textInputProps={{ leadingVisual: SearchIcon }}
  />
    </>;
};
export default Example;
