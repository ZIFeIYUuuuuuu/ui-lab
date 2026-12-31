import { ActionBar } from "@primer/react";
import { ItalicIcon, CodeIcon, LinkIcon, FileAddedIcon, SearchIcon, QuoteIcon, ListUnorderedIcon, ListOrderedIcon, TasklistIcon, BoldIcon } from "@primer/octicons-react";
import React from "react";

const BoldButton = () => <ActionBar.IconButton icon={<BoldIcon />} aria-label="Bold" />;
const FormattingButtons = () => <>
    <BoldButton />
    <ActionBar.IconButton icon={<ItalicIcon />} aria-label="Italic" />
    <ActionBar.IconButton icon={<CodeIcon />} aria-label="Code" />
    <ActionBar.IconButton icon={<LinkIcon />} aria-label="Link" />
  </>;
const AdvancedFormattingButtons = () => <>
    <ActionBar.IconButton icon={<FileAddedIcon />} aria-label="File Added" />
    <ActionBar.IconButton icon={<SearchIcon />} aria-label="Search" />
    <ActionBar.IconButton icon={<QuoteIcon />} aria-label="Insert Quote" />
    <ActionBar.IconButton icon={<ListUnorderedIcon />} aria-label="Unordered List" />
    <ActionBar.IconButton icon={<ListOrderedIcon />} aria-label="Ordered List" />
    <ActionBar.IconButton icon={<TasklistIcon />} aria-label="Task List" />
  </>;

const Example = () => <ActionBar aria-label="Formatting tools">
    <FormattingButtons />
    <ActionBar.Divider />
    <AdvancedFormattingButtons />
  </ActionBar>;
export default Example;
