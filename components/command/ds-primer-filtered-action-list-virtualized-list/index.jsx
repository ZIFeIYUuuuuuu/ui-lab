import React from "react";
import { FilteredActionList } from "@primer/react/experimental";
import classes from "./FilteredActionList.stories.module.css";
import { SearchIcon, ProjectIcon } from "@primer/octicons-react";

const repositoryItems = Array.from({ length: 150 }, (_, index) => {
  const number = index + 1;
  return {
    id: `repository-${number}`,
    text: `primer/react example repository ${number}`,
    description: number % 3 === 0 ? "Updated recently" : "Available to add as context",
    descriptionVariant: "block",
    leadingVisual: ProjectIcon,
    trailingVisual: number % 5 === 0 ? "Private" : "Public"
  };
});

const Example = () => {
  const [filter, setFilter] = React.useState("");
  const visibleItems = repositoryItems.filter((item) => item.text.toLowerCase().includes(filter.toLowerCase()));
  return <>
      <h1>Virtualized list</h1>
      <div>Use virtualization for large client-side lists.</div>
      <FilteredActionList
    aria-label="Repositories"
    className={classes.VirtualizedListContainer}
    items={visibleItems}
    onFilterChange={setFilter}
    placeholderText="Filter repositories"
    showItemDividers
    textInputProps={{ leadingVisual: SearchIcon }}
    virtualized
  />
    </>;
};
export default Example;
