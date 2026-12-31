import { ActionBar } from "@primer/react";
import { BoldIcon, ItalicIcon, CodeIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => <ActionBar aria-label="Formatting tools">
    <ActionBar.IconButton icon={<BoldIcon />} aria-label="Bold" keybindingHint={["Mod+B", "Control+B"]} />
    <ActionBar.IconButton icon={<ItalicIcon />} aria-label="Italic" keybindingHint={["Mod+I", "Control+I"]} />
    <ActionBar.IconButton icon={<CodeIcon />} aria-label="Code" keybindingHint="Mod+E" />
  </ActionBar>;
export default Example;
