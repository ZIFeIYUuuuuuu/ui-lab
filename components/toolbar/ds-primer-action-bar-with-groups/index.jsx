import { ActionBar } from "@primer/react";
import { BoldIcon, ItalicIcon, CodeIcon, LinkIcon, FileAddedIcon, SearchIcon, ListUnorderedIcon, ListOrderedIcon, TasklistIcon, ReplyIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => <ActionBar aria-label="Formatting tools">
    <ActionBar.Group>
      <>
        <ActionBar.IconButton icon={<BoldIcon />} aria-label="Bold" />
        <ActionBar.IconButton icon={<ItalicIcon />} aria-label="Italic" />
        <ActionBar.IconButton icon={<CodeIcon />} aria-label="Code" />
        <ActionBar.IconButton icon={<LinkIcon />} aria-label="Link" />
      </>
    </ActionBar.Group>
    <ActionBar.Divider />
    <ActionBar.Group>
      <ActionBar.IconButton icon={<FileAddedIcon />} aria-label="File Added" />
      <ActionBar.IconButton icon={<SearchIcon />} aria-label="Search" />
    </ActionBar.Group>
    <ActionBar.Group>
      <ActionBar.IconButton icon={<ListUnorderedIcon />} aria-label="Unordered List" />
      <ActionBar.IconButton icon={<ListOrderedIcon />} aria-label="Ordered List" />
    </ActionBar.Group>
    <ActionBar.IconButton icon={<TasklistIcon />} aria-label="Task List" />
    <ActionBar.IconButton icon={<ReplyIcon />} aria-label="Saved Replies" />
  </ActionBar>;
export default Example;
