import { FilteredActionList } from "@primer/react/experimental";
import classes from "./FilteredActionList.stories.module.css";
import { SearchIcon } from "@primer/octicons-react";
import React from "react";

const noop = () => void 0;

const Example = () => {
  return <>
      <h1>Default empty state</h1>
      <div>Render an empty list when there are no items and no custom message.</div>
      <FilteredActionList
    aria-label="Labels"
    className={classes.FeatureListContainer}
    items={[]}
    onFilterChange={noop}
    placeholderText="Filter labels"
    textInputProps={{ leadingVisual: SearchIcon }}
  />
    </>;
};
export default Example;
