import React from "react";
import { FilteredActionList } from "@primer/react/experimental";
import classes from "./FilteredActionList.stories.module.css";
import { SearchIcon, GearIcon, FilterIcon, ProjectIcon, NoteIcon, TypographyIcon, VersionsIcon } from "@primer/octicons-react";

const groupedItems = [
  {
    id: "repo-settings",
    leadingVisual: GearIcon,
    text: "Repository settings",
    description: "Update branch protection and visibility",
    descriptionVariant: "block",
    groupId: "repositories"
  },
  {
    id: "saved-search",
    leadingVisual: SearchIcon,
    text: "Saved search",
    description: "Reuse issue and pull request filters",
    descriptionVariant: "block",
    groupId: "repositories"
  },
  {
    id: "view-settings",
    leadingVisual: FilterIcon,
    text: "View settings",
    groupId: "repositories"
  },
  {
    id: "project-board",
    leadingVisual: ProjectIcon,
    text: "Project board",
    description: "Plan and track work across repositories",
    descriptionVariant: "block",
    groupId: "planning"
  },
  {
    id: "release-notes",
    leadingVisual: NoteIcon,
    text: "Release notes",
    groupId: "planning"
  },
  {
    id: "rename-view",
    leadingVisual: TypographyIcon,
    text: "Rename view",
    groupId: "views"
  },
  {
    id: "duplicate-view",
    leadingVisual: VersionsIcon,
    text: "Duplicate view",
    groupId: "views"
  }
];
const groupMetadata = [
  { groupId: "repositories", header: { title: "Repositories", variant: "filled" } },
  { groupId: "planning", header: { title: "Planning", variant: "filled" } },
  { groupId: "views", header: { title: "Views", variant: "filled" } }
];

const Example = () => {
  const [filter, setFilter] = React.useState("");
  const visibleItems = groupedItems.filter((item) => item.text?.toLowerCase().includes(filter.toLowerCase()));
  return <>
      <h1>Grouped options</h1>
      <div>Group related options under headings.</div>
      <FilteredActionList
    aria-label="Options"
    className={classes.GroupedListContainer}
    groupMetadata={groupMetadata}
    items={visibleItems}
    onFilterChange={setFilter}
    placeholderText="Filter options"
    showItemDividers
    textInputProps={{ leadingVisual: SearchIcon }}
    variant="horizontal-inset"
  />
    </>;
};
export default Example;
