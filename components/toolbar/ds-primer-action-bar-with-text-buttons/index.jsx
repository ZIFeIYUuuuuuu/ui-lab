import { ActionBar } from "@primer/react";
import { FileAddedIcon, SearchIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => <ActionBar aria-label="File actions">
    <ActionBar.Button>Save</ActionBar.Button>
    <ActionBar.Button leadingVisual={FileAddedIcon}>Add file</ActionBar.Button>
    <ActionBar.Button leadingVisual={SearchIcon}>Search</ActionBar.Button>
    <ActionBar.Divider />
    <ActionBar.Button>Cancel</ActionBar.Button>
    <ActionBar.Button disabled>Disabled</ActionBar.Button>
  </ActionBar>;
export default Example;
